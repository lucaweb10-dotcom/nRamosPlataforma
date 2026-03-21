import { SupabaseClient } from "@supabase/supabase-js";
import { DashboardData, LeaderboardEntry, Timeframe } from "../types";

export class DashboardService {
  constructor(private supabase: SupabaseClient) {}

  async getDashboardData(companyId: string, timeframe: Timeframe = "MONTH"): Promise<{ data: DashboardData | null; error: string | null }> {
    try {
      // Define o início do período conforme o timeframe selecionado (UTC para consistência)
      let dateFilter = new Date();
      switch (timeframe) {
        case "DAY": {
          // Início do dia atual (UTC)
          dateFilter.setUTCHours(0, 0, 0, 0);
          break;
        }
        case "WEEK": {
          // Início da semana atual (segunda-feira, UTC)
          const day = dateFilter.getUTCDay(); // 0=Domingo, 1=Segunda, ...
          const diffToMonday = day === 0 ? -6 : 1 - day; // Se domingo, volta 6 dias; senão, ajusta até segunda
          dateFilter.setUTCDate(dateFilter.getUTCDate() + diffToMonday);
          dateFilter.setUTCHours(0, 0, 0, 0);
          break;
        }
        case "MONTH": {
          // Início do mês atual (UTC)
          dateFilter.setUTCDate(1);
          dateFilter.setUTCHours(0, 0, 0, 0);
          break;
        }
        case "YEAR": {
          // Início do ano atual (UTC)
          dateFilter.setUTCMonth(0, 1); // 1º de janeiro
          dateFilter.setUTCHours(0, 0, 0, 0);
          break;
        }
      }

      const { data: sales, error: salesError } = await this.supabase
        .from("sales")
        .select("seller_id, sale_value, status, created_at, profiles!sales_seller_id_fkey!inner(full_name, avatar_url)")
        .eq("company_id", companyId)
        .neq("status", "CANCELADO")
        .is("deleted_at", null)
        .gte("created_at", dateFilter.toISOString());

      if (salesError) {
        throw new Error(`Erro ao buscar vendas: ${salesError.message}`);
      }

      const boardMap = new Map<string, LeaderboardEntry>();
      let totalSalesAmount = 0;
      
      (sales || []).forEach(sale => {
        totalSalesAmount += Number(sale.sale_value);
        
        const profileInfo = Array.isArray(sale.profiles) ? sale.profiles[0] : sale.profiles;
        const sellerName = profileInfo?.full_name || "Sem Nome";
        const avatarUrl = profileInfo?.avatar_url;
        const points = 1 + Math.trunc(Number(sale.sale_value) / 5000);

        const curr = boardMap.get(sale.seller_id) || {
          profile_id: sale.seller_id,
          seller_name: sellerName,
          avatar_url: avatarUrl,
          total_sales: 0,
          total_points: 0,
          revenue: 0
        };

        curr.total_sales += 1;
        curr.total_points += points;
        curr.revenue = (curr.revenue || 0) + Number(sale.sale_value);
        
        boardMap.set(sale.seller_id, curr);
      });

      const leaderboard = Array.from(boardMap.values()).sort((a, b) => b.total_points - a.total_points);

      return {
        data: {
          leaderboard,
          metrics: {
            totalSalesAmount,
            totalSalesCount: sales?.length || 0,
            averageTicket: sales?.length ? totalSalesAmount / sales.length : 0,
            monthOverMonthDeltaPercent: null
          }
        },
        error: null
      };
    } catch (error: any) {
      console.error("[DashboardService] Error:", error);
      return { data: null, error: error.message || "Erro desconhecido ao processar dashboard." };
    }
  }
}
