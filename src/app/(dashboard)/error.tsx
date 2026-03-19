"use client";

import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";

type DashboardErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  return (
    <section className="space-y-3">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary">Falha ao carregar pagina</h1>
        <p className="mt-0.5 text-sm text-text-secondary">
          Tente recarregar os dados. Se o problema persistir, acione o administrador.
        </p>
      </header>

      <Card>
        <p className="text-sm text-status-warning">{error.message || "Erro inesperado."}</p>
        <div className="mt-2">
          <Button onClick={reset} type="button" variant="secondary">
            Tentar novamente
          </Button>
        </div>
      </Card>
    </section>
  );
}