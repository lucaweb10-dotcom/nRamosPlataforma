"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { GoalsService } from "../services/goalsService";
import type { SalesGoal, CompanyGoal } from "../types";

export async function getGoalsPerformanceAction(month: string) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: [], error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const goalsService = new GoalsService(adminSupabase);
    
    return await goalsService.getGoalsPerformance(month);
  } catch (error: any) {
    console.error("[getGoalsPerformanceAction] Error:", error);
    return { data: [], error: error.message || "Erro ao buscar performance de metas." };
  }
}

export async function getSalesGoalsAction(month: string) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: [], error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: [], error: "Empresa não encontrada." };
    }

    const goalsService = new GoalsService(adminSupabase);
    return await goalsService.getSalesGoals(profile.company_id, month);
  } catch (error: any) {
    console.error("[getSalesGoalsAction] Error:", error);
    return { data: [], error: error.message || "Erro ao buscar metas de vendedores." };
  }
}

export async function getCompanyGoalAction(month: string) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: null, error: "Empresa não encontrada." };
    }

    const goalsService = new GoalsService(adminSupabase);
    return await goalsService.getCompanyGoal(profile.company_id, month);
  } catch (error: any) {
    console.error("[getCompanyGoalAction] Error:", error);
    return { data: null, error: error.message || "Erro ao buscar meta da empresa." };
  }
}

export async function createSalesGoalAction(goal: Omit<SalesGoal, "id" | "created_at" | "updated_at" | "company_id">) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: null, error: "Empresa não encontrada." };
    }

    if (profile.role !== "ADMIN") {
      return { data: null, error: "Apenas administradores podem criar metas." };
    }

    const goalsService = new GoalsService(adminSupabase);
    return await goalsService.createSalesGoal({
      ...goal,
      company_id: profile.company_id,
    });
  } catch (error: any) {
    console.error("[createSalesGoalAction] Error:", error);
    return { data: null, error: error.message || "Erro ao criar meta." };
  }
}

export async function createCompanyGoalAction(goal: Omit<CompanyGoal, "id" | "created_at" | "updated_at" | "company_id">) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: null, error: "Empresa não encontrada." };
    }

    if (profile.role !== "ADMIN") {
      return { data: null, error: "Apenas administradores podem criar metas." };
    }

    const goalsService = new GoalsService(adminSupabase);
    return await goalsService.createCompanyGoal({
      ...goal,
      company_id: profile.company_id,
    });
  } catch (error: any) {
    console.error("[createCompanyGoalAction] Error:", error);
    return { data: null, error: error.message || "Erro ao criar meta da empresa." };
  }
}
