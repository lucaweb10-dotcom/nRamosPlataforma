"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";

export async function createSaleAction(saleData: any) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile, error: profileErr } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (profileErr || !profile?.company_id) {
      return { data: null, error: "Empresa não encontrada." };
    }

    const newSale = {
      ...saleData,
      company_id: profile.company_id,
      seller_id: user.id,
      created_by: user.id,
    };

    const { data, error } = await adminSupabase
      .from("sales")
      .insert(newSale)
      .select()
      .single();

    if (error) {
      console.error("[createSaleAction] Error:", error);
      return { data: null, error: error.message };
    }

    revalidatePath("/sales");
    revalidatePath("/dashboard");

    return { data, error: null };
  } catch (error: any) {
    console.error("[createSaleAction] Fatal error:", error);
    return { data: null, error: error.message || "Erro ao criar venda." };
  }
}
