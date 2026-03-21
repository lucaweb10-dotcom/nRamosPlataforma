"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { revalidatePath } from "next/cache";

export async function updateCommissionRateAction(
  userId: string,
  commissionRate: number
) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();

    // Buscar perfil do usuário logado
    const { data: profile, error: profileError } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return { data: null, error: "Perfil não encontrado." };
    }

    // APENAS ADMIN pode alterar taxa de comissão
    if (profile.role !== "ADMIN") {
      return { data: null, error: "Acesso negado. Apenas ADMIN pode alterar taxa de comissão." };
    }

    // Validar taxa
    if (commissionRate < 0 || commissionRate > 100) {
      return { data: null, error: "Taxa de comissão deve estar entre 0 e 100." };
    }

    // Atualizar taxa de comissão
    const { data: updatedProfile, error: updateError } = await adminSupabase
      .from("profiles")
      .update({ commission_rate: commissionRate })
      .eq("id", userId)
      .eq("company_id", profile.company_id)
      .is("deleted_at", null)
      .select()
      .single();

    if (updateError) {
      console.error("[updateCommissionRateAction] Erro:", updateError);
      return { data: null, error: "Erro ao atualizar taxa de comissão." };
    }

    revalidatePath("/users");
    return { data: updatedProfile, error: null };

  } catch (error: any) {
    console.error("[updateCommissionRateAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao atualizar taxa de comissão." };
  }
}
