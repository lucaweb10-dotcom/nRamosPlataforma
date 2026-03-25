"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { revalidatePath } from "next/cache";
import type { Commission } from "../types";

export async function getCommissionsAction() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: [], error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();

    // Buscar perfil do usuário
    const { data: profile, error: profileError } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return { data: [], error: "Perfil não encontrado." };
    }

    // Verificar permissões de acesso
    // ADMIN e ADMINISTRATIVO: veem todas as comissões
    // VENDEDOR: vê apenas suas próprias comissões
    if (!["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(profile.role)) {
      return { data: [], error: "Acesso negado." };
    }

    // Buscar comissões com dados do vendedor e venda
    let query = adminSupabase
      .from("commissions")
      .select(`
        id,
        company_id,
        sale_id,
        seller_id,
        commission_percentage,
        commission_value,
        created_at,
        updated_at,
        deleted_at,
        seller:profiles!commissions_seller_id_fkey(
          id,
          full_name,
          avatar_url
        ),
        sale:sales!commissions_sale_id_fkey(
          id,
          title,
          client_name,
          final_value,
          sale_value,
          status,
          created_at,
          sale_date
        )
      `)
      .eq("company_id", profile.company_id)
      .is("deleted_at", null);

    // VENDEDOR vê apenas suas próprias comissões
    if (profile.role === "VENDEDOR") {
      query = query.eq("seller_id", user.id);
    }

    const { data: commissions, error: commissionsError } = await query.order("created_at", { ascending: false });

    if (commissionsError) {
      console.error("[getCommissionsAction] Erro:", commissionsError);
      return { data: [], error: "Erro ao buscar comissões." };
    }

    return { data: commissions as Commission[], error: null };

  } catch (error: any) {
    console.error("[getCommissionsAction] Erro fatal:", error);
    return { data: [], error: error.message || "Erro ao buscar comissões." };
  }
}

export async function createCommissionAction(commissionData: {
  sale_id: string;
  seller_id: string;
  commission_percentage: number;
  commission_value: number;
}) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();

    // Buscar perfil do usuário
    const { data: profile, error: profileError } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return { data: null, error: "Perfil não encontrado." };
    }

    // Apenas ADMIN pode criar comissões
    if (profile.role !== "ADMIN") {
      return { data: null, error: "Acesso negado. Apenas ADMIN pode criar comissões." };
    }

    // Validações
    if (commissionData.commission_percentage < 0 || commissionData.commission_percentage > 100) {
      return { data: null, error: "Percentual de comissão deve estar entre 0 e 100." };
    }

    if (commissionData.commission_value < 0) {
      return { data: null, error: "Valor de comissão não pode ser negativo." };
    }

    // Verificar se já existe comissão para esta venda
    const { data: existing } = await adminSupabase
      .from("commissions")
      .select("id")
      .eq("sale_id", commissionData.sale_id)
      .is("deleted_at", null)
      .single();

    if (existing) {
      return { data: null, error: "Já existe uma comissão cadastrada para esta venda." };
    }

    // Criar comissão
    const { data: newCommission, error: insertError } = await adminSupabase
      .from("commissions")
      .insert({
        company_id: profile.company_id,
        sale_id: commissionData.sale_id,
        seller_id: commissionData.seller_id,
        commission_percentage: commissionData.commission_percentage,
        commission_value: commissionData.commission_value,
      })
      .select()
      .single();

    if (insertError) {
      console.error("[createCommissionAction] Erro:", insertError);
      return { data: null, error: "Erro ao criar comissão." };
    }

    revalidatePath("/dashboard/commissions");
    return { data: newCommission, error: null };

  } catch (error: any) {
    console.error("[createCommissionAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao criar comissão." };
  }
}

export async function updateCommissionAction(
  commissionId: string,
  commissionData: {
    commission_percentage: number;
    commission_value: number;
  }
) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();

    // Buscar perfil do usuário
    const { data: profile, error: profileError } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return { data: null, error: "Perfil não encontrado." };
    }

    // Apenas ADMIN pode atualizar comissões
    if (profile.role !== "ADMIN") {
      return { data: null, error: "Acesso negado. Apenas ADMIN pode atualizar comissões." };
    }

    // Validações
    if (commissionData.commission_percentage < 0 || commissionData.commission_percentage > 100) {
      return { data: null, error: "Percentual de comissão deve estar entre 0 e 100." };
    }

    if (commissionData.commission_value < 0) {
      return { data: null, error: "Valor de comissão não pode ser negativo." };
    }

    // Atualizar comissão
    const { data: updatedCommission, error: updateError } = await adminSupabase
      .from("commissions")
      .update({
        commission_percentage: commissionData.commission_percentage,
        commission_value: commissionData.commission_value,
      })
      .eq("id", commissionId)
      .eq("company_id", profile.company_id)
      .is("deleted_at", null)
      .select()
      .single();

    if (updateError) {
      console.error("[updateCommissionAction] Erro:", updateError);
      return { data: null, error: "Erro ao atualizar comissão." };
    }

    revalidatePath("/dashboard/commissions");
    return { data: updatedCommission, error: null };

  } catch (error: any) {
    console.error("[updateCommissionAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao atualizar comissão." };
  }
}

export async function deleteCommissionAction(commissionId: string) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();

    // Buscar perfil do usuário
    const { data: profile, error: profileError } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return { data: null, error: "Perfil não encontrado." };
    }

    // Apenas ADMIN pode deletar comissões
    if (profile.role !== "ADMIN") {
      return { data: null, error: "Acesso negado. Apenas ADMIN pode deletar comissões." };
    }

    // Soft delete
    const { error: deleteError } = await adminSupabase
      .from("commissions")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", commissionId)
      .eq("company_id", profile.company_id);

    if (deleteError) {
      console.error("[deleteCommissionAction] Erro:", deleteError);
      return { data: null, error: "Erro ao deletar comissão." };
    }

    revalidatePath("/dashboard/commissions");
    return { data: { id: commissionId }, error: null };

  } catch (error: any) {
    console.error("[deleteCommissionAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao deletar comissão." };
  }
}
