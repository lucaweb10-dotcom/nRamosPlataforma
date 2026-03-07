import { Trophy } from "lucide-react";

import Card from "../../../components/ui/Card";
import { getLeaderboardService } from "../../../lib/application/leaderboard/getLeaderboardService";

export default async function DashboardPage() {
  const { data: leaderboard, error } = await getLeaderboardService();
  const leader = leaderboard[0] ?? null;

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
          <div className="flex items-center justify-between">
            <p className="text-sm text-text-secondary">Lider de Pontos</p>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-surface-soft px-1 py-0.5 text-xs text-status-success">
              <Trophy size={14} />
              1o lugar
            </span>
          </div>

          {leader ? (
            <>
              <p className="mt-1 text-[32px] font-bold leading-none text-text-primary">{leader.seller_name}</p>
              <p className="mt-1 text-sm text-text-secondary">{leader.total_points} pontos no mes vigente</p>
            </>
          ) : (
            <>
              <p className="mt-1 text-base font-semibold text-text-primary">Sem ranking ainda</p>
              <p className="mt-1 text-sm text-text-secondary">
                Registre a primeira venda para ativar o placar de gamificacao.
              </p>
            </>
          )}

          {error ? <p className="mt-1 text-xs text-status-warning">{error}</p> : null}
        </Card>
      </div>
    </section>
  );
}
