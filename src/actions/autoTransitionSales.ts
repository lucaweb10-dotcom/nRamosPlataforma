"use server";

import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Função para transicionar automaticamente vendas aprovadas para EM_OPERACAO
 * quando a data da operação chegar.
 * 
 * Esta função deve ser chamada periodicamente (ex: via cron job ou API route)
 */
export async function autoTransitionApprovedSales() {
  try {
    const adminSupabase = createAdminClient();

    // Buscar vendas aprovadas cuja data de operação já chegou
    // Usar timezone local ao invés de UTC
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    const { data: salesToTransition, error: fetchError } = await adminSupabase
      .from("sales")
      .select("id, client_name, move_date")
      .eq("status", "APROVADO")
      .not("move_date", "is", null)
      .lte("move_date", todayStr)
      .is("deleted_at", null);

    if (fetchError) {
      console.error("[autoTransitionApprovedSales] Erro ao buscar vendas:", fetchError);
      return { 
        success: false, 
        error: fetchError.message,
        transitioned: 0 
      };
    }

    if (!salesToTransition || salesToTransition.length === 0) {
      return { 
        success: true, 
        message: "Nenhuma venda para transicionar",
        transitioned: 0 
      };
    }

    // Atualizar status das vendas para EM_OPERACAO
    const saleIds = salesToTransition.map(sale => sale.id);
    
    const { error: updateError } = await adminSupabase
      .from("sales")
      .update({ 
        status: "EM_OPERACAO",
        updated_at: new Date().toISOString()
      })
      .in("id", saleIds);

    if (updateError) {
      console.error("[autoTransitionApprovedSales] Erro ao atualizar vendas:", updateError);
      return { 
        success: false, 
        error: updateError.message,
        transitioned: 0 
      };
    }

    console.log(`[autoTransitionApprovedSales] ${salesToTransition.length} vendas transicionadas para EM_OPERACAO`);
    
    return { 
      success: true, 
      message: `${salesToTransition.length} vendas transicionadas com sucesso`,
      transitioned: salesToTransition.length,
      sales: salesToTransition.map(s => ({ id: s.id, client: s.client_name }))
    };

  } catch (error: any) {
    console.error("[autoTransitionApprovedSales] Erro fatal:", error);
    return { 
      success: false, 
      error: error.message || "Erro desconhecido",
      transitioned: 0 
    };
  }
}
