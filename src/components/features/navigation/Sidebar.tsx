import Card from "../../../components/ui/Card";
import { LogOut } from "lucide-react";
import { createClient } from "../../../lib/supabase/server";
import SidebarNavLinks from "./SidebarNavLinks";
import { logoutAction } from "../../../lib/application/auth/logoutAction";

type SidebarProps = {
  userId: string;
  userEmail: string;
};

type ProfileRow = {
  full_name: string | null;
  role: string;
  company_id: string;
};

async function loadSidebarIdentity(userId: string) {
  try {
    const supabase = await createClient();

    // 1. Tentar buscar perfil.
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("full_name, role, company_id")
      .eq("id", userId)
      .single<ProfileRow>();

    if (profileError || !profile) {
      return {
        companyName: "MoveFlow Ops",
        fullName: "Usuário",
        role: "N/A",
      };
    }

    // 2. Buscar empresa separadamente.
    const { data: company } = await supabase
      .from("companies")
      .select("name")
      .eq("id", profile.company_id)
      .single<{ name: string }>();

    return {
      companyName: company?.name ?? "MoveFlow Ops",
      fullName: profile.full_name ?? "Colaborador",
      role: profile.role ?? "Membro",
    };
  } catch (error) {
    console.error("Erro loadSidebarIdentity:", error);
    return {
      companyName: "MoveFlow Ops",
      fullName: "Usuário",
      role: "N/A",
    };
  }
}

export default async function Sidebar({ userId, userEmail }: SidebarProps) {
  const identity = await loadSidebarIdentity(userId);

  return (
    <aside className="flex h-screen w-64 flex-shrink-0 flex-col border-r border-white/5 bg-bg-primary/50 p-4 transition-colors backdrop-blur-xl">
      <div className="mb-10 px-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary font-black text-white shadow-lg shadow-brand-primary/20 ring-1 ring-white/10">
            M
          </div>
          <h1 className="text-xl font-bold tracking-tighter text-text-primary">
            MoveFlow
          </h1>
        </div>
      </div>

      <div className="mb-6 rounded-lg bg-surface-card p-3 border border-white/5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/20 text-brand font-bold text-sm">
            {identity.fullName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-text-primary truncate">
              {identity.fullName}
            </p>
            <p className="text-xs text-text-secondary truncate">
              {identity.companyName}
            </p>
            <p className="text-[10px] font-medium text-brand uppercase tracking-wider">
              {identity.role}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <nav className="space-y-6">
          <div>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-text-secondary/40">
              Menu Principal
            </p>
            <SidebarNavLinks />
          </div>
        </nav>
      </div>

      <div className="mt-auto border-t border-white/5 pt-4 space-y-4">
        <form action={logoutAction}>
          <button 
            type="submit"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-status-error hover:bg-status-error/10 transition-colors group"
          >
            <LogOut size={16} className="group-hover:translate-x-0.5 transition-transform" />
            Sair da Plataforma
          </button>
        </form>
        
        <div className="px-3">
          <p className="text-[10px] font-medium text-text-secondary/40">
            v2.0.1 Elite Edition
          </p>
        </div>
      </div>
    </aside>
  );
}
