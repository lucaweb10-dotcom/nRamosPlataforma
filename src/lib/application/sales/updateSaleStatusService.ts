"use server";

import { createClient } from "../../supabase/server";

type SaleStatus = "PENDENTE_OPERACAO" | "EM_OPERACAO" | "CONCLUIDO" | "CANCELADO";

type UpdateSaleStatusInput = {
  sale_id: string;
  new_status: SaleStatus;
  note_text: string;
};

type UpdateSaleStatusResult = {
  success: boolean;
  error: string | null;
};

type ProfileIdentity = {
  company_id: string;
  role: "ADMIN" | "VENDEDOR" | "ADMINISTRATIVO";
};

type SaleIdentity = {
  id: string;
  company_id: string;
  status: SaleStatus;
};

const ALLOWED_ROLES = new Set(["ADMIN", "ADMINISTRATIVO"]);
const ALLOWED_STATUS = new Set(["PENDENTE_OPERACAO", "EM_OPERACAO", "CONCLUIDO", "CANCELADO"]);

export async function updateSaleStatusService(
  input: UpdateSaleStatusInput
): Promise<UpdateSaleStatusResult> {
  try {
    const saleId = input.sale_id?.trim();
    const noteText = input.note_text?.trim();
    const newStatus = input.new_status;

    if (!saleId) {
      return { success: false, error: "Identificador da venda e obrigatorio." };
    }

    if (!noteText) {
      return { success: false, error: "Observacao obrigatoria para registrar alteracao." };
    }

    if (!ALLOWED_STATUS.has(newStatus)) {
      return { success: false, error: "Status informado e invalido." };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Sessao invalida. Faca login novamente." };
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .is("deleted_at", null)
      .single<ProfileIdentity>();

    if (profileError || !profile) {
      return { success: false, error: "Nao foi possivel identificar o perfil do usuario." };
    }

    if (!ALLOWED_ROLES.has(profile.role)) {
      return { success: false, error: "Apenas ADMIN ou ADMINISTRATIVO podem alterar status." };
    }

    const { data: sale, error: saleError } = await supabase
      .from("sales")
      .select("id, company_id, status")
      .eq("id", saleId)
      .eq("company_id", profile.company_id)
      .is("deleted_at", null)
      .single<SaleIdentity>();

    if (saleError || !sale) {
      return { success: false, error: "Venda nao encontrada para a empresa atual." };
    }

    const previousStatus = sale.status;

    const { error: updateError } = await supabase
      .from("sales")
      .update({ status: newStatus, updated_by: user.id })
      .eq("id", sale.id)
      .eq("company_id", profile.company_id);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    const { error: noteError } = await supabase.from("sale_notes").insert({
      company_id: profile.company_id,
      sale_id: sale.id,
      author_id: user.id,
      note: noteText,
    });

    if (noteError) {
      // Defensive rollback to keep status and timeline coherent.
      await supabase
        .from("sales")
        .update({ status: previousStatus, updated_by: user.id })
        .eq("id", sale.id)
        .eq("company_id", profile.company_id);

      return { success: false, error: `Falha ao registrar nota: ${noteError.message}` };
    }

    return { success: true, error: null };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Falha inesperada ao atualizar status.",
    };
  }
}
