import Link from "next/link";
import Card from "../../../components/ui/Card";
import { LogOut } from "lucide-react";
import Image from "next/image";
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
    <aside className="flex h-screen w-64 flex-shrink-0 flex-col bg-gradient-to-b from-[#0E1F18] to-[#071A13] border-r-2 border-[#19352D] transition-colors">
      <Link href="/dashboard" className="p-4 border-b-2 border-[#19352D] hover:bg-[#19352D]/30 transition-all cursor-pointer">
        <div className="flex items-center gap-2">
          <div className="relative h-12 w-12 flex items-center justify-center">
            <Image 
              src="/logo-nramos.png" 
              alt="nRamos Logo" 
              fill
              quality={100}
              className="object-contain"
            />
          </div>
          <div>
            <h1 className="text-base font-bold text-[#DADADA] tracking-tight">
              nRamos
            </h1>
            <p className="text-[7px] text-[#A8B0AD] font-medium uppercase tracking-wider">
              MUDANÇAS E GUARDA MÓVEIS
            </p>
          </div>
        </div>
      </Link>

      <div className="flex-1 overflow-y-auto px-3 py-2 mt-4">
        <nav className="space-y-6">
          <div>
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-widest text-[#A8B0AD]/50">
              Menu Principal
            </p>
            <SidebarNavLinks />
          </div>
        </nav>
      </div>

      <div className="mt-auto border-t-2 border-[#19352D] p-4">
        <form action={logoutAction}>
          <button 
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white bg-[#FB3640] hover:bg-[#FB3640]/90 transition-all shadow-lg hover:shadow-xl group"
          >
            <LogOut size={16} className="group-hover:translate-x-0.5 transition-transform" />
            Sair
          </button>
        </form>
      </div>
    </aside>
  );
}
