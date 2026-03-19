import Card from "../../components/ui/Card";

export default function DashboardLoading() {
  return (
    <section className="space-y-3" aria-busy="true" aria-live="polite">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary">Carregando...</h1>
        <p className="mt-0.5 text-sm text-text-secondary">
          Estamos preparando os dados da sua operacao.
        </p>
      </header>

      <div className="grid gap-3 md:grid-cols-3">
        <Card className="h-24 animate-pulse bg-surface-soft">
          <span className="sr-only">Carregando bloco 1</span>
        </Card>
        <Card className="h-24 animate-pulse bg-surface-soft">
          <span className="sr-only">Carregando bloco 2</span>
        </Card>
        <Card className="h-24 animate-pulse bg-surface-soft">
          <span className="sr-only">Carregando bloco 3</span>
        </Card>
      </div>
    </section>
  );
}