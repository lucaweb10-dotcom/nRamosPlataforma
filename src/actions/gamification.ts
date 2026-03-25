"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { logger } from "../lib/utils/logger";

export type GamificationEntry = {
  seller_id: string;
  company_id: string;
  seller_name: string;
  avatar_url?: string | null;
  total_sales: number;
  total_revenue: number;
  total_points: number;
  sales_detail: Array<{
    sale_id: string;
    sale_value: number;
    points: number;
    sale_date: string;
    status: string;
  }>;
};

export type GamificationLeaderboard = {
  entries: GamificationEntry[];
  currentMonth: string;
  userPosition?: number;
  userPoints?: number;
};

export async function getGamificationLeaderboardAction(): Promise<{
  data: GamificationLeaderboard | null;
  error: string | null;
}> {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();

    // Buscar perfil do usuário para pegar company_id
    const { data: profile, error: profileError } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile?.company_id) {
      return { data: null, error: "Perfil não encontrado." };
    }

    // Buscar leaderboard da VIEW
    const { data: leaderboardData, error: leaderboardError } = await adminSupabase
      .from("gamification_leaderboard")
      .select("*")
      .eq("company_id", profile.company_id)
      .order("total_points", { ascending: false })
      .order("total_revenue", { ascending: false });

    if (leaderboardError) {
      logger.error("[getGamificationLeaderboardAction] Error:", leaderboardError);
      return { data: null, error: "Erro ao buscar leaderboard de gamificação." };
    }

    const entries = (leaderboardData || []) as GamificationEntry[];

    // Encontrar posição do usuário atual
    const userPosition = entries.findIndex((entry) => entry.seller_id === user.id);
    const userEntry = userPosition >= 0 ? entries[userPosition] : null;

    // Mês atual formatado (timezone America/Sao_Paulo para consistência com VIEW SQL)
    const currentMonth = new Date().toLocaleDateString("pt-BR", {
      month: "long",
      year: "numeric",
      timeZone: "America/Sao_Paulo",
    });

    return {
      data: {
        entries,
        currentMonth: currentMonth.charAt(0).toUpperCase() + currentMonth.slice(1),
        userPosition: userPosition >= 0 ? userPosition + 1 : undefined,
        userPoints: userEntry?.total_points,
      },
      error: null,
    };
  } catch (error: any) {
    logger.error("[getGamificationLeaderboardAction] Fatal error:", error);
    return { data: null, error: error.message || "Erro ao carregar gamificação." };
  }
}

