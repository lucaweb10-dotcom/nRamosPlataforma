/**
 * Helpers de autenticação para reduzir duplicação de código
 */

import { createClient } from "../supabase/server";
import { createAdminClient } from "../supabase/admin";

export async function requireAuth() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Usuário não autenticado");
  }

  return { user, supabase };
}

export async function requireAuthWithProfile() {
  const { user, supabase } = await requireAuth();
  const adminSupabase = createAdminClient();

  const { data: profile, error: profileError } = await adminSupabase
    .from("profiles")
    .select("id, company_id, role, full_name, commission_rate")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    throw new Error("Perfil não encontrado");
  }

  return { user, supabase, adminSupabase, profile };
}

export async function requireRole(allowedRoles: string[]) {
  const { user, supabase, adminSupabase, profile } = await requireAuthWithProfile();

  if (!allowedRoles.includes(profile.role)) {
    throw new Error(`Acesso negado. Apenas ${allowedRoles.join(", ")} podem acessar.`);
  }

  return { user, supabase, adminSupabase, profile };
}
