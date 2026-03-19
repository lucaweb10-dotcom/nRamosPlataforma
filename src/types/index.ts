export type Timeframe = "DAY" | "WEEK" | "MONTH" | "YEAR";

export type Profile = {
  id: string;
  full_name: string;
  avatar_url?: string | null;
  company_id?: string | null;
};

export type SaleStatus = "PENDENTE" | "PENDENTE_OPERACAO" | "APROVADO" | "CANCELADO" | "CONCLUIDO" | "EM_PROCESSAMENTO"; // Adjust based on DB enums

export type Sale = {
  id: string;
  title: string;
  sale_value: number;
  status: SaleStatus;
  created_at: string;
  seller_id: string;
  company_id: string;
  deleted_at?: string | null;
  profiles?: Partial<Profile> | Partial<Profile>[]; // Relational response from Supabase
};

export type LeaderboardEntry = {
  profile_id: string;
  seller_name: string;
  total_sales: number;
  total_points: number;
  avatar_url?: string | null;
  revenue?: number;
};

export type DashboardMetrics = {
  totalSalesAmount: number;
  totalSalesCount: number;
  averageTicket: number;
  monthOverMonthDeltaPercent: number | null;
};

export type DashboardData = {
  leaderboard: LeaderboardEntry[];
  metrics: DashboardMetrics;
};
