"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Settings, Truck, Layers, Calendar, Users, DollarSign, Target, Building2 } from "lucide-react";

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
  { label: "Colaboradores", href: "/users", Icon: Users, matchPrefix: "/users" },
  { label: "Comissões", href: "/commissions", Icon: DollarSign, matchPrefix: "/commissions" },
  { label: "Metas", href: "/goals", Icon: Target, matchPrefix: "/goals" },
  { label: "Empresa", href: "/settings/company", Icon: Building2, matchPrefix: "/settings/company" },
  { label: "Sistema UI", href: "/design-system", Icon: Layers },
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

  return (
    <nav className="mt-4 space-y-1 text-sm">
      {NAV_ITEMS.map((item) => {
        const active = isActivePath(pathname, item);

        return (
          <Link
            key={item.href}
            className={[
              "group flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
              active
                ? "bg-white/10 text-text-primary shadow-sm"
                : "text-text-secondary hover:bg-white/5 hover:text-text-primary",
            ].join(" ")}
            href={item.href}
          >
            <item.Icon size={16} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}