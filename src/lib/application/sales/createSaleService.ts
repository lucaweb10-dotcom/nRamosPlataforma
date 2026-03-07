"use server";

import { createClient } from "../../supabase/server";

type CreateSaleInput = {
  client_name: string;
  sale_value: number;
};

type CreateSaleResult = {
  success: boolean;
  error: string | null;
};

type ProfileCompany = {
  company_id: string;
};

export async function createSaleService(input: CreateSaleInput): Promise<CreateSaleResult> {
  try {
    const clientName = input.client_name?.trim();
    const saleValue = Number(input.sale_value);

    if (!clientName) {
      return { success: false, error: "Nome do cliente e obrigatorio." };
    }

    if (!Number.isFinite(saleValue) || saleValue <= 0) {
      return { success: false, error: "Valor da venda deve ser maior que zero." };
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
      .select("company_id")
      .eq("id", user.id)
      .is("deleted_at", null)
      .single<ProfileCompany>();

    if (profileError || !profile?.company_id) {
      return { success: false, error: "Nao foi possivel identificar a empresa do usuario." };
    }

    const { error: insertError } = await supabase.from("sales").insert({
      company_id: profile.company_id,
      seller_id: user.id,
      created_by: user.id,
      title: clientName,
      sale_value: saleValue,
    });

    if (insertError) {
      return { success: false, error: insertError.message };
    }

    return { success: true, error: null };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Falha inesperada ao criar venda.",
    };
  }
}
