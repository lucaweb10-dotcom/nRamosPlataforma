import { Suspense } from "react";
import ErrorState from "../../../components/ui/ErrorState";
import { getSalesAction } from "../../../actions/sales";
import SalesTable from "../../../components/sales/SalesTable";

export const revalidate = 0;

export default async function SalesPage() {
  const { data: sales, error } = await getSalesAction();

  if (error) {
    return (
      <section className="space-y-8 animate-in fade-in duration-1000 pb-20">
        <header>
          <h1 className="text-4xl font-black tracking-tighter text-text-primary">Operacional</h1>
          <p className="text-sm font-medium text-text-secondary/40">Controle e lançamento de vendas</p>
        </header>
        <ErrorState
          message={error || "Erro ao carregar os dados de vendas"}
          onRetry={undefined}
          className="mx-auto w-full max-w-xl"
        />
      </section>
    );
  }

  return (
    <section className="space-y-8 animate-in fade-in duration-1000 pb-20">
      <header>
        <h1 className="text-4xl font-black tracking-tighter text-text-primary">Operacional</h1>
        <p className="text-sm font-medium text-text-secondary/40">Controle e lançamento de vendas</p>
      </header>

      <Suspense fallback={<div className="h-64 w-full animate-pulse bg-white/5 rounded-2xl" />}>
        <SalesTable sales={sales as any} />
      </Suspense>
    </section>
  );
}
