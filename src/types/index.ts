export type Timeframe = "DAY" | "WEEK" | "MONTH" | "YEAR";

export type UserRole = "ADMIN" | "VENDEDOR" | "ADMINISTRATIVO";

export type Profile = {
  id: string;
  full_name: string;
  avatar_url?: string | null;
  company_id?: string | null;
  role?: UserRole;
};

export type SaleStatus = "ORCAMENTO" | "APROVADO" | "PENDENTE_OPERACAO" | "EM_OPERACAO" | "CONCLUIDO" | "CANCELADO";

export type MoveType = "RESIDENCIAL" | "COMERCIAL" | "INTERESTADUAL";

export type PaymentStatus = "PENDENTE" | "PARCIAL" | "PAGO" | "ATRASADO";

export type Sale = {
  id: string;
  title: string;
  sale_value: number;
  insurance_value?: number;
  estimated_cost?: number;
  profit?: number;
  move_type?: MoveType;
  status: SaleStatus;
  created_at: string;
  seller_id: string;
  company_id: string;
  created_by: string;
  updated_by?: string;
  
  // Dados do Cliente
  client_name?: string;
  client_phone?: string;
  client_email?: string;
  client_cpf_cnpj?: string;
  client_address?: string;
  
  // Origem
  origin_city?: string;
  origin_state?: string;
  origin_address?: string;
  origin_complement?: string;
  origin_neighborhood?: string;
  origin_zipcode?: string;
  
  // Destino
  destination_city?: string;
  destination_state?: string;
  destination_address?: string;
  destination_complement?: string;
  destination_neighborhood?: string;
  destination_zipcode?: string;
  
  // Valores
  freight_value?: number;
  additional_services_value?: number;
  discount_value?: number;
  final_value?: number;
  
  // Dados Operacionais
  volume_m3?: number;
  weight_kg?: number;
  items_quantity?: number;
  has_elevator_origin?: boolean;
  has_elevator_destination?: boolean;
  floor_origin?: number;
  floor_destination?: number;
  
  // Pagamento
  payment_method?: string;
  payment_status?: PaymentStatus;
  payment_date?: string;
  installments?: number;
  
  // Comissão
  commission_percentage?: number;
  commission_value?: number;
  auxiliary_seller_id?: string;
  auxiliary_commission_percentage?: number;
  
  // Observações
  special_items?: string;
  observations?: string;
  internal_notes?: string;
  cancellation_reason?: string;
  
  // Datas
  sale_date?: string;
  move_date?: string;
  estimated_delivery_date?: string;
  actual_delivery_date?: string;
  
  ag_sis?: "OK" | "NOK";
  deleted_at?: string | null;
  profiles?: Partial<Profile> | Partial<Profile>[];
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

export type SalesGoal = {
  id: string;
  company_id: string;
  seller_id: string;
  month: string;
  goal_amount: number;
  include_insurance?: boolean;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
};

export type CompanyGoal = {
  id: string;
  company_id: string;
  month: string;
  goal_amount: number;
  include_insurance?: boolean;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
};

export type GoalPerformance = {
  seller_id: string;
  seller_name: string;
  goal_amount: number;
  achieved_amount: number;
  achievement_percentage: number;
  total_sales: number;
};

export type Team = {
  id: string;
  company_id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
};

export type VehicleStatus = "DISPONIVEL" | "EM_USO" | "MANUTENCAO";

export type Vehicle = {
  id: string;
  company_id: string;
  plate: string;
  model?: string;
  capacity_m3?: number;
  status?: VehicleStatus;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
};

export type SaleOperation = {
  id: string;
  company_id: string;
  sale_id: string;
  team_id?: string;
  vehicle_id?: string;
  scheduled_date?: string;
  execution_date?: string;
  packing_done: boolean;
  disassembly_done: boolean;
  delivery_done: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  team?: Team;
  vehicle?: Vehicle;
  sale?: Partial<Sale> & {
    seller?: Partial<Profile>;
  };
};

export type ConversionMetrics = {
  total_orcamentos: number;
  total_vendas_fechadas: number;
  conversion_rate: number;
  orcamentos_value: number;
  vendas_value: number;
};

export type SaleNote = {
  id: string;
  company_id: string;
  sale_id: string;
  author_id: string;
  note: string;
  created_at: string;
  author?: Partial<Profile>;
};

export type Commission = {
  id: string;
  company_id: string;
  sale_id: string;
  seller_id: string;
  commission_percentage: number;
  commission_value: number;
  is_auxiliary?: boolean;
  main_commission_id?: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  seller?: Partial<Profile>;
  sale?: Partial<Sale>;
};
