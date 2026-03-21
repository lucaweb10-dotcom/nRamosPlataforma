"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { revalidatePath } from "next/cache";

export async function getCompanyAction() {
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
      .select("company_id")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return { data: null, error: "Perfil não encontrado." };
    }

    // Buscar dados da empresa
    const { data: company, error: companyError } = await adminSupabase
      .from("companies")
      .select("*")
      .eq("id", profile.company_id)
      .is("deleted_at", null)
      .single();

    if (companyError) {
      console.error("[getCompanyAction] Erro:", companyError);
      return { data: null, error: "Erro ao buscar empresa." };
    }

    return { data: company, error: null };

  } catch (error: any) {
    console.error("[getCompanyAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao buscar empresa." };
  }
}

export async function updateCompanyAction(companyData: {
  name?: string;
  logo_url?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zipcode?: string;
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

    // Apenas ADMIN pode atualizar dados da empresa
    if (profile.role !== "ADMIN") {
      return { data: null, error: "Acesso negado. Apenas ADMIN pode atualizar a empresa." };
    }

    // Atualizar empresa
    const { data: updatedCompany, error: updateError } = await adminSupabase
      .from("companies")
      .update(companyData)
      .eq("id", profile.company_id)
      .is("deleted_at", null)
      .select()
      .single();

    if (updateError) {
      console.error("[updateCompanyAction] Erro:", updateError);
      return { data: null, error: "Erro ao atualizar empresa." };
    }

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");
    
    return { data: updatedCompany, error: null };

  } catch (error: any) {
    console.error("[updateCompanyAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao atualizar empresa." };
  }
}
