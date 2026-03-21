"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { SalesService } from "../services/salesService";
import type { Sale } from "../types";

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

export async function createSaleAction(saleData: Partial<Sale>) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile, error: profileErr } = await adminSupabase
      .from("profiles")
      .select("company_id")
      .eq("id", user.id)
      .single();

    if (profileErr || !profile?.company_id) {
      return { data: null, error: "Empresa não encontrada." };
    }

    const salesService = new SalesService(adminSupabase);
    return await salesService.createSale({
      ...saleData,
      company_id: profile.company_id,
      seller_id: saleData.seller_id || user.id, // Use seller from form, fallback to logged user
      created_by: user.id,
    });

  } catch (error: any) {
    console.error("Erro ao criar venda:", error);
    return { data: null, error: error.message };
  }
}

export async function updateSaleAction(saleId: string, saleData: Partial<Sale>) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const salesService = new SalesService(adminSupabase);
    
    return await salesService.updateSale(saleId, {
      ...saleData,
      updated_by: user.id,
    });

  } catch (error: any) {
    console.error("Erro ao atualizar venda:", error);
    return { data: null, error: error.message };
  }
}

export async function deleteSaleAction(saleId: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const salesService = new SalesService(adminSupabase);
    
    return await salesService.deleteSale(saleId);

  } catch (error: any) {
    console.error("Erro ao excluir venda:", error);
    return { data: null, error: error.message };
  }
}
