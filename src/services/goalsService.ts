import type { SupabaseClient } from "@supabase/supabase-js";
import type { SalesGoal, CompanyGoal, GoalPerformance } from "../types";

export class GoalsService {
  constructor(private supabase: SupabaseClient) {}

  async getSalesGoals(companyId: string, month: string) {
    const { data, error } = await this.supabase
      .from("sales_goals")
      .select("*, profiles(full_name, avatar_url)")
      .eq("company_id", companyId)
      .eq("month", month)
      .is("deleted_at", null)
      .order("goal_amount", { ascending: false });

    if (error) {
      console.error("[GoalsService] Error fetching sales goals:", error);
      return { data: [], error: error.message };
    }

    return { data: data as SalesGoal[], error: null };
  }

  async getCompanyGoal(companyId: string, month: string) {
    const { data, error } = await this.supabase
      .from("company_goals")
      .select("*")
      .eq("company_id", companyId)
      .eq("month", month)
      .is("deleted_at", null)
      .single();

    if (error && error.code !== "PGRST116") {
      console.error("[GoalsService] Error fetching company goal:", error);
      return { data: null, error: error.message };
    }

    return { data: data as CompanyGoal | null, error: null };
  }

  async getGoalsPerformance(month: string) {
    const { data, error } = await this.supabase
      .rpc("get_goals_performance", { p_month: month });

    if (error) {
      console.error("[GoalsService] Error fetching goals performance:", error);
      return { data: [], error: error.message };
    }

    return { data: data as GoalPerformance[], error: null };
  }

  async createSalesGoal(goal: Omit<SalesGoal, "id" | "created_at" | "updated_at">) {
    const { data, error } = await this.supabase
      .from("sales_goals")
      .insert(goal)
      .select()
      .single();

    if (error) {
      console.error("[GoalsService] Error creating sales goal:", error);
      return { data: null, error: error.message };
    }

    return { data: data as SalesGoal, error: null };
  }

  async updateSalesGoal(id: string, updates: Partial<SalesGoal>) {
    const { data, error } = await this.supabase
      .from("sales_goals")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("[GoalsService] Error updating sales goal:", error);
      return { data: null, error: error.message };
    }

    return { data: data as SalesGoal, error: null };
  }

  async createCompanyGoal(goal: Omit<CompanyGoal, "id" | "created_at" | "updated_at">) {
    const { data, error } = await this.supabase
      .from("company_goals")
      .insert(goal)
      .select()
      .single();

    if (error) {
      console.error("[GoalsService] Error creating company goal:", error);
      return { data: null, error: error.message };
    }

    return { data: data as CompanyGoal, error: null };
  }

  async updateCompanyGoal(id: string, updates: Partial<CompanyGoal>) {
    const { data, error } = await this.supabase
      .from("company_goals")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("[GoalsService] Error updating company goal:", error);
      return { data: null, error: error.message };
    }

    return { data: data as CompanyGoal, error: null };
  }
}
