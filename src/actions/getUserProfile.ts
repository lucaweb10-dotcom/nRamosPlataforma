"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";

export async function getUserProfileAction() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile, error: profileError } = await adminSupabase
      .from("profiles")
      .select("id, full_name, company_id, role, avatar_url")
      .eq("id", user.id)
      .is("deleted_at", null)
      .single();

    if (profileError || !profile) {
      return { data: null, error: "Perfil não encontrado." };
    }

    return { 
      data: {
        id: profile.id,
        fullName: profile.full_name,
        companyId: profile.company_id,
        role: profile.role as "ADMIN" | "ADMINISTRATIVO" | "VENDEDOR",
        avatarUrl: profile.avatar_url,
      }, 
      error: null 
    };

  } catch (error: any) {
    console.error("[getUserProfileAction] Erro:", error);
    return { data: null, error: error.message || "Erro ao buscar perfil." };
  }
}
