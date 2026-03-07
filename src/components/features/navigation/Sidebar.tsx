import Link from "next/link";
import { Home, Settings, Truck } from "lucide-react";

import Card from "../../../components/ui/Card";
import { createClient } from "../../../lib/supabase/server";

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
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, company_id")
    .eq("id", userId)
    .is("deleted_at", null)
    .single<ProfileRow>();

  if (!profile) {
    return {
      companyName: "Empresa nao encontrada",
      fullName: "Usuario",
      role: "N/A",
    };
  }

  const { data: company } = await supabase
    .from("companies")
    .select("name")
    .eq("id", profile.company_id)
    .is("deleted_at", null)
    .single<{ name: string }>();

  return {
    companyName: company?.name ?? "Empresa sem nome",
    fullName: profile.full_name ?? "Usuario sem nome",
    role: profile.role,
  };
}

export default async function Sidebar({ userId, userEmail }: SidebarProps) {
  const identity = await loadSidebarIdentity(userId);

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-border-card bg-bg-secondary p-3">
      <div>
        <h1 className="text-base font-bold text-text-primary">NRamos</h1>
        <p className="mt-0.5 text-sm text-text-secondary">Central Operacional</p>
      </div>

      <nav className="mt-4 space-y-1 text-sm">
        <Link
          className="flex items-center gap-1 rounded-md px-2 py-1 text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
          href="/dashboard"
        >
          <Home size={16} />
          Dashboard
        </Link>
        <Link
          className="flex items-center gap-1 rounded-md px-2 py-1 text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
          href="/sales"
        >
          <Truck size={16} />
          Operacional
        </Link>
        <Link
          className="flex items-center gap-1 rounded-md px-2 py-1 text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
          href="#"
        >
          <Settings size={16} />
          Configuracoes
        </Link>
      </nav>

      <div className="mt-auto">
        <Card className="bg-surface-soft">
          <p className="text-xs uppercase tracking-wide text-text-secondary">Empresa</p>
          <p className="mt-0.5 text-sm font-semibold text-text-primary">{identity.companyName}</p>

          <p className="mt-2 text-xs uppercase tracking-wide text-text-secondary">Usuario</p>
          <p className="mt-0.5 text-sm text-text-primary">{identity.fullName}</p>
          <p className="text-xs text-text-secondary">{userEmail}</p>

          <p className="mt-2 text-xs uppercase tracking-wide text-text-secondary">Role</p>
          <p className="mt-0.5 text-sm text-text-primary">{identity.role}</p>
        </Card>
      </div>
    </aside>
  );
}
