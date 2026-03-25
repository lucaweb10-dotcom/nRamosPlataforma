"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Settings, Truck, Layers, Calendar, Users, DollarSign, Target, Building2, FileText, Trophy } from "lucide-react";

type NavItem = {
  label: string;
  href: string;
  Icon: typeof Home;
  matchPrefix?: string;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", Icon: Home },
  { label: "Vendas", href: "/sales", Icon: Truck, matchPrefix: "/sales" },
  { label: "Operações", href: "/operations", Icon: Calendar, matchPrefix: "/operations" },
  { label: "Ranking", href: "/gamification", Icon: Trophy, matchPrefix: "/gamification" },
  { label: "Colaboradores", href: "/users", Icon: Users, matchPrefix: "/users" },
  { label: "Comissões", href: "/commissions", Icon: DollarSign, matchPrefix: "/commissions" },
  { label: "Metas", href: "/goals", Icon: Target, matchPrefix: "/goals" },
  { label: "Relatórios", href: "/reports", Icon: FileText, matchPrefix: "/reports" },
  { label: "Configurações", href: "/settings", Icon: Settings },
];

function isActivePath(pathname: string, item: NavItem) {
  if (item.matchPrefix) {
    return pathname === item.matchPrefix || pathname.startsWith(`${item.matchPrefix}/`);
  }

  return pathname === item.href;
}

export default function SidebarNavLinks() {
  const pathname = usePathname();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUserRole = async () => {
      const { getUserProfileAction } = await import("@/actions/getUserProfile");
      const result = await getUserProfileAction();
      if (!result.error && result.data) {
        setUserRole(result.data.role);
      }
      setIsLoading(false);
    };
    loadUserRole();
  }, []);

  // Não renderizar até carregar o perfil para evitar flash
  if (isLoading) {
    return null;
  }

  return (
    <nav className="space-y-1.5">
      {NAV_ITEMS.filter((item) => {
        // Ocultar Colaboradores para vendedores
        if (item.href === "/users" && userRole === "VENDEDOR") {
          return false;
        }
        return true;
      }).map((item) => {
        const active = isActivePath(pathname, item);

        return (
          <Link
            key={item.href}
            className={[
              "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-all duration-200",
              active
                ? "bg-gradient-to-r from-[#FB3640] to-[#FB3640]/90 text-white shadow-lg shadow-[#FB3640]/20"
                : "text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]",
            ].join(" ")}
            href={item.href}
          >
            <item.Icon size={18} className={active ? "" : "group-hover:scale-110 transition-transform"} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}