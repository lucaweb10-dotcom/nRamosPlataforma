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
    
    // Buscar perfil do usuário para verificar role
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("role, company_id")
      .eq("id", user.id)
      .single();
    
    // Se for vendedor, aplicar restrições
    if (profile?.role === "VENDEDOR") {
      const { data: sale } = await adminSupabase
        .from("sales")
        .select("seller_id")
        .eq("id", saleId)
        .single();
      
      // Vendedor pode alterar status de qualquer venda
      // Mas só pode editar outros campos de suas próprias vendas
      const attemptedFields = Object.keys(saleData).filter(key => key !== "updated_by");
      const isOnlyStatusChange = attemptedFields.length === 1 && attemptedFields[0] === "status";
      
      // Se não for apenas mudança de status, verificar se é a própria venda
      if (!isOnlyStatusChange && sale && sale.seller_id !== user.id) {
        return { data: null, error: "Você só pode alterar o status de vendas de outros vendedores. Para editar outras informações, a venda deve ser sua." };
      }
      
      // Se for venda de outro vendedor, só pode alterar status
      if (sale && sale.seller_id !== user.id) {
        const allowedFields = ["status"];
        const unauthorizedFields = attemptedFields.filter(field => !allowedFields.includes(field));
        
        if (unauthorizedFields.length > 0) {
          return { data: null, error: "Você só pode alterar o status de vendas de outros vendedores." };
        }
      }
    }
    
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
