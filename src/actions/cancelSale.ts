"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { revalidatePath } from "next/cache";

export async function cancelSaleAction(saleId: string, reason: string) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    // Validar motivo
    if (!reason || reason.trim().length < 10) {
      return { data: null, error: "Motivo do cancelamento deve ter pelo menos 10 caracteres." };
    }

    const adminSupabase = createAdminClient();

    // 1. Buscar perfil do usuário
    const { data: profile, error: profileError } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return { data: null, error: "Perfil não encontrado." };
    }

    // 2. Verificar permissão (apenas ADMIN e ADMINISTRATIVO podem cancelar)
    if (!["ADMIN", "ADMINISTRATIVO"].includes(profile.role)) {
      return { data: null, error: "Você não tem permissão para cancelar vendas." };
    }

    // 3. Buscar a venda para validar
    const { data: sale, error: saleError } = await adminSupabase
      .from("sales")
      .select("id, company_id, status, title")
      .eq("id", saleId)
      .eq("company_id", profile.company_id)
      .is("deleted_at", null)
      .single();

    if (saleError || !sale) {
      return { data: null, error: "Venda não encontrada." };
    }

    if (sale.status === "CANCELADO") {
      return { data: null, error: "Esta venda já está cancelada." };
    }

    // 4. Atualizar status da venda para CANCELADO
    const { error: updateError } = await adminSupabase
      .from("sales")
      .update({
        status: "CANCELADO",
        updated_by: user.id,
      })
      .eq("id", saleId);

    if (updateError) {
      console.error("[cancelSaleAction] Erro ao atualizar venda:", updateError);
      return { data: null, error: "Erro ao cancelar venda." };
    }

    // 5. Registrar motivo no diário de bordo (sale_notes) - OBRIGATÓRIO pelo PRD
    const { error: noteError } = await adminSupabase
      .from("sale_notes")
      .insert({
        company_id: profile.company_id,
        sale_id: saleId,
        author_id: user.id,
        note: `[CANCELAMENTO] ${reason.trim()}`,
      });

    if (noteError) {
      console.error("[cancelSaleAction] Erro ao registrar nota:", noteError);
      // Não falhar a operação, mas logar o erro
    }

    // 6. Revalidar caches
    revalidatePath("/sales");
    revalidatePath("/dashboard");

    return { 
      data: { 
        id: saleId, 
        status: "CANCELADO" 
      }, 
      error: null 
    };

  } catch (error: any) {
    console.error("[cancelSaleAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao cancelar venda." };
  }
}
