import { SupabaseClient } from "@supabase/supabase-js";
import { Sale } from "../types";

export class SalesService {
  constructor(private supabase: SupabaseClient) {}

  async getSales(companyId: string): Promise<{ data: Sale[]; error: string | null }> {
    try {
      const { data: sales, error } = await this.supabase
        .from("sales")
        .select("id, title, sale_value, status, created_at, seller_id, company_id, profiles!sales_seller_id_fkey!inner(full_name)")
        .eq("company_id", companyId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (error) {
        throw new Error(`Erro ao buscar vendas do banco: ${error.message}`);
      }

      // Supabase is returning loosely typed data based on select, we cast it to our known type
      return { data: (sales as unknown) as Sale[], error: null };
    } catch (error: any) {
      console.error("[SalesService] Error:", error);
      return { data: [], error: error.message || "Erro desconhecido ao processar vendas." };
    }
  }
}
