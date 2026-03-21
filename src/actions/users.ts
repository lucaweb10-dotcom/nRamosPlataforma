"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { revalidatePath } from "next/cache";
import type { UserRole } from "../lib/permissions/roles";

export async function getCompanyUsersAction() {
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

    // Apenas ADMIN e ADMINISTRATIVO podem ver todos os usuários
    if (!["ADMIN", "ADMINISTRATIVO"].includes(profile.role)) {
      return { data: [], error: "Acesso negado. Apenas ADMIN e ADMINISTRATIVO podem visualizar colaboradores." };
    }

    // Buscar todos os usuários da empresa
    const { data: profiles, error: usersError } = await adminSupabase
      .from("profiles")
      .select("id, full_name, role, commission_rate, avatar_url, created_at")
      .eq("company_id", profile.company_id)
      .is("deleted_at", null)
      .order("created_at", { ascending: false });
    
    if (usersError) {
      console.error("[getCompanyUsersAction] Erro:", usersError);
      return { data: [], error: "Erro ao buscar colaboradores." };
    }

    // Buscar emails do auth.users para cada perfil
    const { data: { users: authUsers } } = await adminSupabase.auth.admin.listUsers();
    
    // Combinar dados de profiles com emails de auth
    const users = profiles?.map(profile => {
      const authUser = authUsers?.find(u => u.id === profile.id);
      return {
        ...profile,
        email: authUser?.email || undefined
      };
    }) || [];

    return { data: users, error: null };

  } catch (error: any) {
    console.error("[getCompanyUsersAction] Erro fatal:", error);
    return { data: [], error: error.message || "Erro ao buscar colaboradores." };
  }
}

export async function inviteUserAction(userData: {
  email: string;
  full_name: string;
  role: UserRole;
  commission_rate?: number;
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

    // APENAS ADMIN pode convidar novos usuários
    if (profile.role !== "ADMIN") {
      return { data: null, error: "Acesso negado. Apenas ADMIN pode convidar colaboradores." };
    }

    // Validações
    if (!userData.email || !userData.email.includes("@")) {
      return { data: null, error: "E-mail inválido." };
    }

    if (!userData.full_name || userData.full_name.trim().length < 3) {
      return { data: null, error: "Nome deve ter pelo menos 3 caracteres." };
    }

    if (!["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(userData.role)) {
      return { data: null, error: "Cargo inválido." };
    }

    // Verificar se o e-mail já está cadastrado no Auth
    const { data: existingAuthUser } = await adminSupabase.auth.admin.listUsers();
    const emailExists = existingAuthUser?.users?.some(
      (u: any) => u.email?.toLowerCase() === userData.email.toLowerCase()
    ) || false;

    if (emailExists) {
      return { data: null, error: "Este e-mail já está cadastrado no sistema." };
    }

    // Criar usuário no Supabase Auth
    const { data: authData, error: createAuthError } = await adminSupabase.auth.admin.createUser({
      email: userData.email.toLowerCase(),
      email_confirm: true,
      user_metadata: {
        full_name: userData.full_name,
      },
    });

    if (createAuthError || !authData.user) {
      console.error("[inviteUserAction] Erro ao criar auth:", createAuthError);
      return { data: null, error: "Erro ao criar usuário no sistema de autenticação." };
    }

    // Criar perfil do usuário
    const profileData: any = {
      id: authData.user.id,
      full_name: userData.full_name,
      role: userData.role,
      company_id: profile.company_id,
    };

    // Adicionar taxa de comissão se for VENDEDOR
    if (userData.role === "VENDEDOR" && userData.commission_rate !== undefined) {
      profileData.commission_rate = userData.commission_rate;
    }

    const { data: newProfile, error: profileCreateError } = await adminSupabase
      .from("profiles")
      .insert(profileData)
      .select()
      .single();

    if (profileCreateError) {
      console.error("[inviteUserAction] Erro ao criar perfil:", profileCreateError);
      
      // Tentar deletar o usuário do auth se falhar ao criar perfil
      await adminSupabase.auth.admin.deleteUser(authData.user.id);
      
      return { data: null, error: "Erro ao criar perfil do colaborador." };
    }

    // Enviar e-mail de convite (Supabase envia automaticamente)
    await adminSupabase.auth.admin.inviteUserByEmail(userData.email.toLowerCase());

    revalidatePath("/dashboard/users");
    
    return { 
      data: {
        id: newProfile.id,
        email: userData.email,
        full_name: newProfile.full_name,
        role: newProfile.role,
      }, 
      error: null 
    };

  } catch (error: any) {
    console.error("[inviteUserAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao convidar colaborador." };
  }
}

export async function updateUserRoleAction(userId: string, newRole: UserRole) {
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

    // APENAS ADMIN pode alterar cargos
    if (profile.role !== "ADMIN") {
      return { data: null, error: "Acesso negado. Apenas ADMIN pode alterar cargos." };
    }

    // Não pode alterar o próprio cargo
    if (userId === user.id) {
      return { data: null, error: "Você não pode alterar seu próprio cargo." };
    }

    // Validar cargo
    if (!["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(newRole)) {
      return { data: null, error: "Cargo inválido." };
    }

    // Atualizar cargo
    const { data: updatedProfile, error: updateError } = await adminSupabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", userId)
      .eq("company_id", profile.company_id)
      .is("deleted_at", null)
      .select()
      .single();

    if (updateError) {
      console.error("[updateUserRoleAction] Erro:", updateError);
      return { data: null, error: "Erro ao atualizar cargo." };
    }

    revalidatePath("/dashboard/users");
    
    return { data: updatedProfile, error: null };

  } catch (error: any) {
    console.error("[updateUserRoleAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao atualizar cargo." };
  }
}

export async function deleteUserAction(userId: string) {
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

    // APENAS ADMIN pode remover usuários
    if (profile.role !== "ADMIN") {
      return { data: null, error: "Acesso negado. Apenas ADMIN pode remover colaboradores." };
    }

    // Não pode remover a si mesmo
    if (userId === user.id) {
      return { data: null, error: "Você não pode remover sua própria conta." };
    }

    // Soft delete no perfil
    const { error: deleteError } = await adminSupabase
      .from("profiles")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", userId)
      .eq("company_id", profile.company_id);

    if (deleteError) {
      console.error("[deleteUserAction] Erro:", deleteError);
      return { data: null, error: "Erro ao remover colaborador." };
    }

    revalidatePath("/dashboard/users");
    
    return { data: { id: userId }, error: null };

  } catch (error: any) {
    console.error("[deleteUserAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao remover colaborador." };
  }
}
