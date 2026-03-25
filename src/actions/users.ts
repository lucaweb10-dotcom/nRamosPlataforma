"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { validatePassword } from "../lib/utils/passwordValidation";

export async function getSellersAction() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: [], error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: [], error: "Empresa não encontrada." };
    }

    const { data: sellers, error } = await adminSupabase
      .from("profiles")
      .select("id, full_name")
      .eq("company_id", profile.company_id)
      .eq("role", "VENDEDOR")
      .order("full_name");

    if (error) {
      console.error("[getSellersAction] Error:", error);
      return { data: [], error: "Erro ao buscar vendedores." };
    }

    return { data: sellers || [], error: null };
  } catch (error: any) {
    console.error("[getSellersAction] Error:", error);
    return { data: [], error: error.message || "Erro ao buscar vendedores." };
  }
}
import { revalidatePath } from "next/cache";
import type { UserRole } from "../lib/permissions/roles";

export async function getSellersForSalesAction() {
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
      .select("company_id")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return { data: [], error: "Perfil não encontrado." };
    }

    // Buscar vendedores da mesma empresa (qualquer usuário pode ver vendedores)
    const { data: sellers, error: sellersError } = await adminSupabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("company_id", profile.company_id)
      .in("role", ["VENDEDOR", "ADMIN", "ADMINISTRATIVO"])
      .is("deleted_at", null)
      .order("full_name");
    
    if (sellersError) {
      console.error("[getSellersForSalesAction] Erro:", sellersError);
      return { data: [], error: "Erro ao buscar vendedores." };
    }

    return { data: sellers || [], error: null };
  } catch (error: any) {
    console.error("[getSellersForSalesAction] Erro:", error);
    return { data: [], error: error.message || "Erro ao buscar vendedores." };
  }
}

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
      const authUser = authUsers?.find((u: { id: string; email?: string }) => u.id === profile.id);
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

export async function createUserAction(userData: {
  email: string;
  full_name: string;
  role: UserRole;
  password: string;
  participates_in_commissions?: boolean;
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

    // APENAS ADMIN pode criar novos usuários
    if (profile.role !== "ADMIN") {
      return { data: null, error: "Acesso negado. Apenas ADMIN pode criar colaboradores." };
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

    // Validar senha forte
    if (!userData.password) {
      return { data: null, error: "Senha é obrigatória." };
    }
    
    const passwordValidation = validatePassword(userData.password);
    if (passwordValidation.strength === 'weak') {
      return { data: null, error: "Senha fraca. A senha deve ter no mínimo 8 caracteres, incluindo maiúsculas, minúsculas, números e caracteres especiais." };
    }

    // Verificar se o e-mail já está cadastrado no Auth
    const { data: existingAuthUser } = await adminSupabase.auth.admin.listUsers();
    const emailExists = existingAuthUser?.users?.some(
      (u: any) => u.email?.toLowerCase() === userData.email.toLowerCase()
    ) || false;

    if (emailExists) {
      return { data: null, error: "Este e-mail já está cadastrado no sistema." };
    }

    // Criar usuário no Supabase Auth com senha definida
    const { data: authData, error: createAuthError } = await adminSupabase.auth.admin.createUser({
      email: userData.email.toLowerCase(),
      password: userData.password,
      email_confirm: true,
      user_metadata: {
        full_name: userData.full_name,
      },
    });

    if (createAuthError || !authData.user) {
      console.error("[createUserAction] Erro ao criar auth:", createAuthError);
      return { data: null, error: "Erro ao criar usuário no sistema de autenticação." };
    }

    // Criar perfil do usuário
    const profileData: any = {
      id: authData.user.id,
      full_name: userData.full_name,
      role: userData.role,
      company_id: profile.company_id,
      commission_rate: Number(userData.commission_rate) || 0,
    };

    const { data: newProfile, error: profileCreateError } = await adminSupabase
      .from("profiles")
      .insert(profileData)
      .select()
      .single();

    if (profileCreateError) {
      console.error("[createUserAction] Erro ao criar perfil:", profileCreateError);
      
      // Tentar deletar o usuário do auth se falhar ao criar perfil
      await adminSupabase.auth.admin.deleteUser(authData.user.id);
      
      return { data: null, error: "Erro ao criar perfil do colaborador." };
    }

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
    console.error("[createUserAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao criar colaborador." };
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

export async function updateUserDataAction(
  userId: string,
  userData: {
    full_name?: string;
    email?: string;
    password?: string;
    role?: UserRole;
    participates_in_commissions?: boolean;
    commission_rate?: number;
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

    // APENAS ADMIN pode atualizar dados de outros usuários
    if (profile.role !== "ADMIN") {
      return { data: null, error: "Acesso negado. Apenas ADMIN pode atualizar colaboradores." };
    }

    // Não pode atualizar a si mesmo
    if (userId === user.id) {
      return { data: null, error: "Você não pode atualizar seus próprios dados por aqui." };
    }

    // Validações
    if (userData.email && !userData.email.includes("@")) {
      return { data: null, error: "E-mail inválido." };
    }

    if (userData.full_name && userData.full_name.trim().length < 3) {
      return { data: null, error: "Nome deve ter pelo menos 3 caracteres." };
    }

    if (userData.role && !["ADMIN", "ADMINISTRATIVO", "VENDEDOR"].includes(userData.role)) {
      return { data: null, error: "Cargo inválido." };
    }

    // Validar senha forte se fornecida
    if (userData.password) {
      const passwordValidation = validatePassword(userData.password);
      if (passwordValidation.strength === 'weak') {
        return { data: null, error: "Senha fraca. A senha deve ter no mínimo 8 caracteres, incluindo maiúsculas, minúsculas, números e caracteres especiais." };
      }
    }

    // Atualizar dados no Auth (email e/ou senha)
    if (userData.email || userData.password) {
      const authUpdateData: any = {};
      
      if (userData.email) {
        authUpdateData.email = userData.email.toLowerCase();
      }
      
      if (userData.password) {
        authUpdateData.password = userData.password;
      }

      const { error: authUpdateError } = await adminSupabase.auth.admin.updateUserById(
        userId,
        authUpdateData
      );

      if (authUpdateError) {
        console.error("[updateUserDataAction] Erro ao atualizar auth:", authUpdateError);
        return { data: null, error: "Erro ao atualizar dados de autenticação." };
      }
    }

    // Atualizar dados no perfil
    const profileUpdateData: any = {};
    
    if (userData.full_name) {
      profileUpdateData.full_name = userData.full_name;
    }
    
    if (userData.role) {
      profileUpdateData.role = userData.role;
    }
    
    if (userData.commission_rate !== undefined) {
      profileUpdateData.commission_rate = Number(userData.commission_rate) || 0;
    }

    // Só atualizar se houver dados para atualizar
    if (Object.keys(profileUpdateData).length > 0) {
      const { data: updatedProfile, error: updateError } = await adminSupabase
        .from("profiles")
        .update(profileUpdateData)
        .eq("id", userId)
        .eq("company_id", profile.company_id)
        .is("deleted_at", null)
        .select()
        .single();

      if (updateError) {
        console.error("[updateUserDataAction] Erro ao atualizar perfil:", updateError);
        return { data: null, error: "Erro ao atualizar dados do colaborador." };
      }

      revalidatePath("/dashboard/users");
      
      return { data: updatedProfile, error: null };
    }

    revalidatePath("/dashboard/users");
    return { data: { id: userId }, error: null };

  } catch (error: any) {
    console.error("[updateUserDataAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao atualizar colaborador." };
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
