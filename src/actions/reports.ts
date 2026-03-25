"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { OperationsService } from "../services/operationsService";
import type { Sale, Commission, SaleOperation, Profile } from "../types";

export type ReportsTimeframe = "DAY" | "WEEK" | "MONTH" | "QUARTER" | "YEAR" | "CUSTOM";

export type ReportsFilters = {
  timeframe?: ReportsTimeframe;
  startDate?: string;
  endDate?: string;
  sellerId?: string;
};

export type ReportsSummary = {
  totalRevenue: number;
  totalSales: number;
  averageTicket: number;
  conversionRate: number;
  totalCommissions: number;
  totalOperations: number;
  totalInsurance: number;
  totalPendingSales: number;
  periodStart: string;
  periodEnd: string;
};

export type ReportsChartSeries = {
  salesByMonth: Array<{ month: string; value: number; count: number }>;
  salesByStatus: Array<{ status: string; value: number }>;
  salesBySeller: Array<{ sellerId: string; sellerName: string; value: number; count: number }>;
  commissionsByMonth: Array<{ month: string; value: number }>;
  operationsTimeline: Array<{ date: string; value: number }>;
};

export type ReportsTableData = {
  topSellers: Array<{ sellerId: string; sellerName: string; total: number; count: number; averageTicket: number }>;
  topCities: Array<{ city: string; value: number; count: number }>;
  recentOperations: Array<{ id: string; saleTitle?: string; scheduledDate?: string; teamName?: string; status?: string }>;
};

export type ReportsData = {
  summary: ReportsSummary;
  charts: ReportsChartSeries;
  tables: ReportsTableData;
};

function getDateRange(filters: ReportsFilters): { start: Date; end: Date } {
  const now = new Date();
  const timeframe = filters.timeframe || "MONTH";

  if (timeframe === "CUSTOM" && filters.startDate && filters.endDate) {
    return {
      start: new Date(`${filters.startDate}T00:00:00`),
      end: new Date(`${filters.endDate}T23:59:59`),
    };
  }

  const start = new Date(now);

  switch (timeframe) {
    case "DAY":
      start.setHours(0, 0, 0, 0);
      break;
    case "WEEK": {
      const day = start.getDay();
      const diff = start.getDate() - day + (day === 0 ? -6 : 1); // segunda-feira
      start.setDate(diff);
      start.setHours(0, 0, 0, 0);
      break;
    }
    case "MONTH":
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      break;
    case "QUARTER": {
      const currentMonth = start.getMonth();
      const quarterStartMonth = currentMonth - (currentMonth % 3);
      start.setMonth(quarterStartMonth, 1);
      start.setHours(0, 0, 0, 0);
      break;
    }
    case "YEAR":
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
      break;
  }

  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

function formatPeriodDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

function getMonthKey(date: string): string {
  if (!date) return "Sem data";
  const dt = new Date(date);
  if (Number.isNaN(dt.getTime())) {
    return "Sem data";
  }
  const month = dt.toLocaleString("pt-BR", { month: "short" });
  const year = dt.getFullYear();
  return `${month.charAt(0).toUpperCase() + month.slice(1)} ${year}`;
}

function normalizeValue(value?: number | null): number {
  if (!value) return 0;
  return Number.isFinite(value) ? Number(value) : 0;
}

function pickSaleDate(sale: Partial<Sale>): string {
  return sale.sale_date || sale.created_at || new Date().toISOString();
}

export async function getReportsDataAction(filters: ReportsFilters): Promise<{ data: ReportsData | null; error: string | null }> {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();

    const { data: profile, error: profileError } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile?.company_id) {
      return { data: null, error: "Empresa não encontrada para este usuário." };
    }

    const { start, end } = getDateRange(filters);

    let salesQuery = adminSupabase
      .from("sales")
      .select(`
        id,
        sale_value,
        final_value,
        insurance_value,
        status,
        sale_date,
        created_at,
        seller_id,
        move_type,
        origin_city,
        destination_city,
        profiles!sales_seller_id_fkey(id, full_name)
      `)
      .eq("company_id", profile.company_id)
      .is("deleted_at", null)
      .gte("created_at", start.toISOString())
      .lte("created_at", end.toISOString());

    if (filters.sellerId) {
      salesQuery = salesQuery.eq("seller_id", filters.sellerId);
    }

    const { data: salesData, error: salesError } = await salesQuery;

    if (salesError) {
      return { data: null, error: `Erro ao buscar vendas: ${salesError.message}` };
    }

    const sales = (salesData as unknown as Sale[]) || [];

    const { data: commissionsData, error: commissionsError } = await adminSupabase
      .from("commissions")
      .select("commission_value, created_at")
      .eq("company_id", profile.company_id)
      .is("deleted_at", null)
      .gte("created_at", start.toISOString())
      .lte("created_at", end.toISOString());

    if (commissionsError) {
      return { data: null, error: `Erro ao buscar comissões: ${commissionsError.message}` };
    }

    const commissions = (commissionsData as unknown as Commission[]) || [];

    const operationsService = new OperationsService(adminSupabase);
    const { data: operationsData } = await operationsService.getAllOperations(profile.company_id, formatPeriodDate(start), formatPeriodDate(end));
    const operations = (operationsData as unknown as SaleOperation[]) || [];

    const totalRevenue = sales.reduce((sum, sale) => sum + normalizeValue(sale.final_value ?? sale.sale_value), 0);
    const totalInsurance = sales.reduce((sum, sale) => sum + normalizeValue(sale.insurance_value), 0);
    const totalSales = sales.length;
    const averageTicket = totalSales ? totalRevenue / totalSales : 0;

    const orcamentos = sales.filter((sale) => sale.status === "ORCAMENTO").length;
    const vendasFechadas = sales.filter((sale) => ["PENDENTE_OPERACAO", "EM_OPERACAO", "CONCLUIDO"].includes(sale.status)).length;
    const conversionRate = orcamentos > 0 ? (vendasFechadas / orcamentos) * 100 : 0;

    const totalCommissions = commissions.reduce((sum, commission) => sum + normalizeValue(commission.commission_value), 0);
    const totalOperations = operations.length;
    const totalPendingSales = sales.filter((sale) => ["ORCAMENTO", "PENDENTE_OPERACAO"].includes(sale.status)).length;

    const salesByMonthMap = new Map<string, { value: number; count: number }>();
    const statusMap = new Map<string, number>();
    const sellerMap = new Map<string, { sellerName: string; value: number; count: number }>();
    const cityMap = new Map<string, { value: number; count: number }>();

    sales.forEach((sale) => {
      const amount = normalizeValue(sale.final_value ?? sale.sale_value);
      const monthKey = getMonthKey(pickSaleDate(sale));
      const statusCount = statusMap.get(sale.status) || 0;
      statusMap.set(sale.status, statusCount + 1);

      const monthEntry = salesByMonthMap.get(monthKey) || { value: 0, count: 0 };
      monthEntry.value += amount;
      monthEntry.count += 1;
      salesByMonthMap.set(monthKey, monthEntry);

      const profileInfo = Array.isArray(sale.profiles) ? sale.profiles[0] : sale.profiles;
      const sellerName = (profileInfo as Partial<Profile>)?.full_name || "Sem Vendedor";
      const sellerId = sale.seller_id || "sem-vendedor";
      const sellerEntry = sellerMap.get(sellerId) || { sellerName, value: 0, count: 0 };
      sellerEntry.value += amount;
      sellerEntry.count += 1;
      sellerMap.set(sellerId, sellerEntry);

      const originCity = sale.origin_city || "Não informado";
      const cityEntry = cityMap.get(originCity) || { value: 0, count: 0 };
      cityEntry.value += amount;
      cityEntry.count += 1;
      cityMap.set(originCity, cityEntry);
    });

    const salesByMonth = Array.from(salesByMonthMap.entries())
      .map(([month, data]) => ({ month, value: Number(data.value.toFixed(2)), count: data.count }))
      .sort((a, b) => {
        const [monthA, yearA] = a.month.split(" ");
        const [monthB, yearB] = b.month.split(" ");
        const dateA = new Date(`${monthA} 1, ${yearA}`);
        const dateB = new Date(`${monthB} 1, ${yearB}`);
        return dateA.getTime() - dateB.getTime();
      });

    const salesByStatus = Array.from(statusMap.entries()).map(([status, value]) => ({ status, value }));

    const salesBySeller = Array.from(sellerMap.entries()).map(([sellerId, data]) => ({
      sellerId,
      sellerName: data.sellerName,
      value: Number(data.value.toFixed(2)),
      count: data.count,
    }));

    const commissionsByMonthMap = new Map<string, number>();
    commissions.forEach((commission) => {
      const monthKey = getMonthKey(commission.created_at);
      const current = commissionsByMonthMap.get(monthKey) || 0;
      commissionsByMonthMap.set(monthKey, current + normalizeValue(commission.commission_value));
    });

    const commissionsByMonth = Array.from(commissionsByMonthMap.entries())
      .map(([month, value]) => ({ month, value: Number(value.toFixed(2)) }))
      .sort((a, b) => {
        const [monthA, yearA] = a.month.split(" ");
        const [monthB, yearB] = b.month.split(" ");
        const dateA = new Date(`${monthA} 1, ${yearA}`);
        const dateB = new Date(`${monthB} 1, ${yearB}`);
        return dateA.getTime() - dateB.getTime();
      });

    const operationsTimelineMap = new Map<string, number>();
    operations.forEach((operation) => {
      const keyDate = operation.scheduled_date || operation.execution_date;
      if (!keyDate) return;
      const dateKey = formatPeriodDate(new Date(keyDate));
      const current = operationsTimelineMap.get(dateKey) || 0;
      operationsTimelineMap.set(dateKey, current + 1);
    });

    const operationsTimeline = Array.from(operationsTimelineMap.entries())
      .map(([date, value]) => ({ date, value }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const topSellers = salesBySeller
      .map((seller) => ({
        sellerId: seller.sellerId,
        sellerName: seller.sellerName,
        total: seller.value,
        count: seller.count,
        averageTicket: seller.count ? Number((seller.value / seller.count).toFixed(2)) : 0,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    const topCities = Array.from(cityMap.entries())
      .map(([city, data]) => ({ city, value: Number(data.value.toFixed(2)), count: data.count }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    const recentOperations = operations
      .sort((a, b) => {
        const dateA = a.scheduled_date || a.execution_date || "";
        const dateB = b.scheduled_date || b.execution_date || "";
        return new Date(dateB).getTime() - new Date(dateA).getTime();
      })
      .slice(0, 5)
      .map((op) => ({
        id: op.id,
        saleTitle: op.sale?.title,
        scheduledDate: op.scheduled_date,
        teamName: op.team?.name,
        status: op.sale?.status,
      }));

    const summary: ReportsSummary = {
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalSales,
      averageTicket: Number(averageTicket.toFixed(2)),
      conversionRate: Number(conversionRate.toFixed(2)),
      totalCommissions: Number(totalCommissions.toFixed(2)),
      totalOperations,
      totalInsurance: Number(totalInsurance.toFixed(2)),
      totalPendingSales,
      periodStart: formatPeriodDate(start),
      periodEnd: formatPeriodDate(end),
    };

    const charts: ReportsChartSeries = {
      salesByMonth,
      salesByStatus,
      salesBySeller,
      commissionsByMonth,
      operationsTimeline,
    };

    const tables: ReportsTableData = {
      topSellers,
      topCities,
      recentOperations,
    };

    return { data: { summary, charts, tables }, error: null };
  } catch (error: any) {
    console.error("[getReportsDataAction] Error:", error);
    return { data: null, error: error.message || "Erro ao carregar relatórios." };
  }
}
