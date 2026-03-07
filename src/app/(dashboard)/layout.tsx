import type { ReactNode } from "react";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <div className="mx-auto flex min-h-screen w-full">
        <aside className="w-64 border-r border-border-card bg-bg-secondary p-3">
          <div className="mb-4 text-base font-bold">NRamos</div>
          <nav className="space-y-1 text-sm">
            <a className="block rounded-md px-2 py-1 text-text-secondary hover:bg-surface-hover hover:text-text-primary" href="#">
              Operacoes
            </a>
            <a className="block rounded-md px-2 py-1 text-text-secondary hover:bg-surface-hover hover:text-text-primary" href="#">
              Vendas
            </a>
            <a className="block rounded-md px-2 py-1 text-text-secondary hover:bg-surface-hover hover:text-text-primary" href="#">
              Ranking
            </a>
          </nav>
        </aside>
        <main className="flex-1 p-3">{children}</main>
      </div>
    </div>
  );
}
