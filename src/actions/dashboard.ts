"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { DashboardService } from "../services/dashboardService";
import { Timeframe } from "../types";

export async function getDashboardDataAction(timeframe: Timeframe = "MONTH") {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    // Bypass RLS just to retrieve the user's company safely to prevent RLS recursion loops.
    const adminSupabase = createAdminClient();
    const { data: profiles, error: profileError } = await adminSupabase
      .from("profiles")
      .select("company_id")
      .eq("id", user.id)
      .limit(1);

    if (profileError || !profiles || profiles.length === 0 || !profiles[0].company_id) {
      console.warn("[getDashboardDataAction] ERRO DE PROFILE. UserLogado:", user.id, "ProfilesResult:", profiles, "Erro:", profileError);
      return { data: null, error: `Empresa não encontrada para este perfil. (Logado ID: ${user.id})` };
    }

    const companyId = profiles[0].company_id;

    // A Action não se importa em COMO o dashboard é calculado. Ela delega pro Serviço.
    // Usamos o adminSupabase para buscar as vendas pois as policies do RLS ('sales_select_by_role' vs 'profiles_select_same_company') causam 'stack depth limit exceeded'.
    const dashboardService = new DashboardService(adminSupabase);
    const result = await dashboardService.getDashboardData(companyId, timeframe);
    
    return result;

  } catch (error: any) {
    console.error("[getDashboardDataAction] Action error:", error);
    return { data: null, error: error.message || "Falha critica no servidor." };
  }
}
