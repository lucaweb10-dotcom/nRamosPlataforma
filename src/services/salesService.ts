import { SupabaseClient } from "@supabase/supabase-js";
import { Sale } from "../types";

export class SalesService {
  constructor(private supabase: SupabaseClient) {}

  async getSales(companyId: string): Promise<{ data: Sale[]; error: string | null }> {
    try {
      const { data: sales, error } = await this.supabase
        .from("sales")
        .select(`
          *,
          profiles!sales_seller_id_fkey(
            id,
            full_name,
            role
          )
        `)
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

  async createSale(saleData: Partial<Sale>): Promise<{ data: Sale | null; error: string | null }> {
    try {
      const { data: sale, error } = await this.supabase
        .from("sales")
        .insert(saleData)
        .select()
        .single();

      if (error) {
        throw new Error(`Erro ao criar venda: ${error.message}`);
      }

      return { data: sale as Sale, error: null };
    } catch (error: any) {
      console.error("[SalesService] Error creating sale:", error);
      return { data: null, error: error.message || "Erro ao criar venda." };
    }
  }

  async updateSale(saleId: string, saleData: Partial<Sale>): Promise<{ data: Sale | null; error: string | null }> {
    try {
      const { data: sale, error } = await this.supabase
        .from("sales")
        .update(saleData)
        .eq("id", saleId)
        .select()
        .single();

      if (error) {
        throw new Error(`Erro ao atualizar venda: ${error.message}`);
      }

      return { data: sale as Sale, error: null };
    } catch (error: any) {
      console.error("[SalesService] Error updating sale:", error);
      return { data: null, error: error.message || "Erro ao atualizar venda." };
    }
  }

  async deleteSale(saleId: string): Promise<{ data: { id: string } | null; error: string | null }> {
    try {
      const { error } = await this.supabase
        .from("sales")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", saleId);

      if (error) {
        throw new Error(`Erro ao excluir venda: ${error.message}`);
      }

      return { data: { id: saleId }, error: null };
    } catch (error: any) {
      console.error("[SalesService] Error deleting sale:", error);
      return { data: null, error: error.message || "Erro ao excluir venda." };
    }
  }
}
