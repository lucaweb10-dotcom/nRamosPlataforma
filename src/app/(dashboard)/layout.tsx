import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import Sidebar from "../../components/features/navigation/Sidebar";
import Topbar from "../../components/features/navigation/Topbar";
import { createClient } from "../../lib/supabase/server";

type DashboardLayoutProps = {
  children: ReactNode;
};

type ProfileRow = {
  full_name: string | null;
  company_id: string;
  role: string;
};

async function loadUserIdentity(userId: string) {
  try {
    const supabase = await createClient();

    // 1. Tentar buscar perfil de forma resiliente
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("full_name, company_id, role")
      .eq("id", userId)
      .single();

    if (profileError || !profile) {
      console.error("[Identity] Profile fetch fail:", profileError.message || profileError);
      return { userName: "Usuário Principal", companyName: "Minha Empresa", userRole: "Geral" };
    }

    // 2. Buscar empresa de forma isolada (evita bloqueios de RLS por joins)
    const { data: company, error: companyError } = await supabase
      .from("companies")
      .select("name")
      .eq("id", profile.company_id)
      .single();

    if (companyError) {
      console.error("[Identity] Company fetch fail:", companyError);
    }

    return {
      userName: profile.full_name || "Membro MoveFlow",
      companyName: company?.name || "Empresa Padrão",
      userRole: profile.role || "Membro"
    };
  } catch (error) {
    console.error("[Identity] Fatal error:", error);
    return { userName: "Usuário", companyName: "MoveFlow", userRole: "N/A" };
  }
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  const identity = await loadUserIdentity(user.id);
  
  // Usar email como fallback se o nome do perfil não existir
  const userName = identity.userName === "Usuário Principal" && user.email 
    ? user.email.split('@')[0] 
    : identity.userName;

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary text-text-primary transition-colors">
      <Sidebar userEmail={user.email ?? ""} userId={user.id} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar userName={userName} companyName={identity.companyName} userRole={identity.userRole} />
        <main className="flex-1 overflow-y-auto p-6 md:p-10">
          <div className="mx-auto max-w-[1200px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
