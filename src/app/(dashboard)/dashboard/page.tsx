import Card from "../../../components/ui/Card";

export default function DashboardPage() {
  return (
    <section className="space-y-3">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary">Visao Geral</h1>
        <p className="mt-0.5 text-sm text-text-secondary">
          Panorama rapido das operacoes e resultado comercial do mes.
        </p>
      </header>

      <div className="grid gap-3 md:grid-cols-3">
        <Card>
          <p className="text-sm text-text-secondary">Vendas do Mes</p>
          <p className="mt-1 text-3xl font-bold text-text-primary">R$ 248.900</p>
          <p className="mt-1 text-sm text-text-secondary">+12% vs mes anterior</p>
        </Card>

        <Card>
          <p className="text-sm text-text-secondary">Ticket Medio</p>
          <p className="mt-1 text-3xl font-bold text-text-primary">R$ 17.780</p>
          <p className="mt-1 text-sm text-text-secondary">Estavel nos ultimos 7 dias</p>
        </Card>

        <Card>
          <p className="text-sm text-text-secondary">Lider de Pontos</p>
          <p className="mt-1 text-3xl font-bold text-brand-primary">Amanda Costa</p>
          <p className="mt-1 text-sm text-text-secondary">42 pontos no mes vigente</p>
        </Card>
      </div>
    </section>
  );
}
