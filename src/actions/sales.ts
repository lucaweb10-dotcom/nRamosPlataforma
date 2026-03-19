"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { SalesService } from "../services/salesService";

export async function getSalesAction() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: [], error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile, error: profileErr } = await adminSupabase
      .from("profiles")
      .select("company_id")
      .eq("id", user.id)
      .single();

    if (profileErr || !profile?.company_id) {
      console.warn("[getSalesAction] ERRO DE PROFILE. UserLogado:", user.id, "ProfileResult:", profile, "Erro:", profileErr);
      return { data: [], error: `Empresa não encontrada. (Logado ID: ${user.id})` };
    }

    // Usamos adminSupabase pois o Supabase RLS ('sales_select_by_role' vs 'profiles_select_same_company') entra em loop.
    const salesService = new SalesService(adminSupabase);
    return await salesService.getSales(profile.company_id);

  } catch (error: any) {
    console.error("Erro ao buscar vendas:", error);
    return { data: [], error: error.message };
  }
}
