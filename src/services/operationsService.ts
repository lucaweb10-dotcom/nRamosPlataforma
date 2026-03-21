import type { SupabaseClient } from "@supabase/supabase-js";
import type { Team, Vehicle, SaleOperation } from "../types";

export class OperationsService {
  constructor(private supabase: SupabaseClient) {}

  async getTeams(companyId: string) {
    const { data, error } = await this.supabase
      .from("teams")
      .select("*")
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .order("name");

    if (error) {
      console.error("[OperationsService] Error fetching teams:", error);
      return { data: [], error: error.message };
    }

    return { data: data as Team[], error: null };
  }

  async getVehicles(companyId: string) {
    const { data, error } = await this.supabase
      .from("vehicles")
      .select("*")
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .order("plate");

    if (error) {
      console.error("[OperationsService] Error fetching vehicles:", error);
      return { data: [], error: error.message };
    }

    return { data: data as Vehicle[], error: null };
  }

  async getSaleOperation(saleId: string) {
    const { data, error } = await this.supabase
      .from("sale_operations")
      .select("*, team:teams(*), vehicle:vehicles(*)")
      .eq("sale_id", saleId)
      .is("deleted_at", null)
      .single();

    if (error && error.code !== "PGRST116") {
      console.error("[OperationsService] Error fetching sale operation:", error);
      return { data: null, error: error.message };
    }

    return { data: data as SaleOperation | null, error: null };
  }

  async createSaleOperation(operation: Omit<SaleOperation, "id" | "created_at" | "updated_at">) {
    const { data, error } = await this.supabase
      .from("sale_operations")
      .insert(operation)
      .select()
      .single();

    if (error) {
      console.error("[OperationsService] Error creating sale operation:", error);
      return { data: null, error: error.message };
    }

    return { data: data as SaleOperation, error: null };
  }

  async updateSaleOperation(id: string, updates: Partial<SaleOperation>) {
    const { data, error } = await this.supabase
      .from("sale_operations")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("[OperationsService] Error updating sale operation:", error);
      return { data: null, error: error.message };
    }

    return { data: data as SaleOperation, error: null };
  }

  async createTeam(team: Omit<Team, "id" | "created_at" | "updated_at">) {
    const { data, error } = await this.supabase
      .from("teams")
      .insert(team)
      .select()
      .single();

    if (error) {
      console.error("[OperationsService] Error creating team:", error);
      return { data: null, error: error.message };
    }

    return { data: data as Team, error: null };
  }

  async createVehicle(vehicle: Omit<Vehicle, "id" | "created_at" | "updated_at">) {
    const { data, error } = await this.supabase
      .from("vehicles")
      .insert(vehicle)
      .select()
      .single();

    if (error) {
      console.error("[OperationsService] Error creating vehicle:", error);
      return { data: null, error: error.message };
    }

    return { data: data as Vehicle, error: null };
  }

  async updateVehicle(id: string, updates: Partial<Vehicle>) {
    const { data, error } = await this.supabase
      .from("vehicles")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("[OperationsService] Error updating vehicle:", error);
      return { data: null, error: error.message };
    }

    return { data: data as Vehicle, error: null };
  }

  async getAllOperations(companyId: string, startDate?: string, endDate?: string) {
    let query = this.supabase
      .from("sale_operations")
      .select(`
        *,
        team:teams(*),
        vehicle:vehicles(*),
        sale:sales(
          id,
          title,
          sale_value,
          status,
          move_type,
          origin_city,
          destination_city,
          seller:profiles!sales_seller_id_fkey(id, full_name)
        )
      `)
      .eq("company_id", companyId)
      .is("deleted_at", null);

    if (startDate) {
      query = query.gte("scheduled_date", startDate);
    }

    if (endDate) {
      query = query.lte("scheduled_date", endDate);
    }

    const { data, error } = await query.order("scheduled_date", { ascending: true });

    if (error) {
      console.error("[OperationsService] Error fetching all operations:", error);
      return { data: [], error: error.message };
    }

    return { data: data || [], error: null };
  }
}
