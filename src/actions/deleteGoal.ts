"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";

export async function deleteGoalAction(goalId: string, goalType: "company" | "sales") {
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

    if (profile.role !== "ADMIN" && profile.role !== "ADMINISTRATIVO") {
      return { data: null, error: "Apenas administradores podem excluir metas." };
    }

    const tableName = goalType === "company" ? "company_goals" : "sales_goals";

    // Soft delete - marcar como deletado ao invés de remover
    const { data, error } = await adminSupabase
      .from(tableName)
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", goalId)
      .eq("company_id", profile.company_id)
      .select()
      .single();

    if (error) {
      console.error("[deleteGoalAction] Error:", error);
      return { data: null, error: error.message || "Erro ao excluir meta." };
    }

    return { data, error: null };
  } catch (error: any) {
    console.error("[deleteGoalAction] Error:", error);
    return { data: null, error: error.message || "Erro ao excluir meta." };
  }
}
