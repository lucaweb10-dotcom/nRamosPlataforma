import { DollarSign, Target, Percent } from "lucide-react";
import Card from "../ui/Card";
import { LeaderboardEntry } from "../../types";

interface DashboardMetricsProps {
  leaderboard: LeaderboardEntry[];
  metrics: { averageTicket: number } | null;
}

export default function DashboardMetrics({ leaderboard, metrics }: DashboardMetricsProps) {
  const totalRevenue = leaderboard.reduce((acc, curr) => acc + Number(curr.revenue || 0), 0);
  const totalSales = leaderboard.reduce((acc, curr) => acc + curr.total_sales, 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2">
      <Card className="flex items-center gap-4 bg-brand-primary/[0.03] border-brand-primary/10 transition-transform duration-300 hover:scale-[1.02]">
        <div className="h-12 w-12 rounded-2xl bg-brand-primary/20 flex items-center justify-center text-brand-primary shadow-lg shadow-brand-primary/10 ring-1 ring-brand-primary/30">
          <DollarSign size={24} />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary/40">Receita Total</p>
          <h4 className="text-xl font-black tracking-tighter text-text-primary">
            R$ {totalRevenue.toLocaleString('pt-BR')}
          </h4>
        </div>
      </Card>

      <Card className="flex items-center gap-4 bg-status-success/[0.03] border-status-success/10 transition-transform duration-300 hover:scale-[1.02]">
        <div className="h-12 w-12 rounded-2xl bg-status-success/20 flex items-center justify-center text-status-success shadow-lg shadow-status-success/10 ring-1 ring-status-success/30">
          <Target size={24} />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary/40">Vendas Realizadas</p>
          <h4 className="text-xl font-black tracking-tighter text-text-primary">
            {totalSales}
          </h4>
        </div>
      </Card>

      <Card className="flex items-center gap-4 bg-status-info/[0.03] border-status-info/10 transition-transform duration-300 hover:scale-[1.02]">
        <div className="h-12 w-12 rounded-2xl bg-status-info/20 flex items-center justify-center text-status-info shadow-lg shadow-status-info/10 ring-1 ring-status-info/30">
          <Percent size={24} />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary/40">Ticket Médio</p>
          <h4 className="text-xl font-black tracking-tighter text-text-primary">
            R$ {Number(metrics?.averageTicket ?? 0).toLocaleString('pt-BR')}
          </h4>
        </div>
      </Card>

      <Card className="bg-brand-primary flex flex-col justify-center p-4 border-none shadow-brand-primary/20">
         <p className="text-[10px] font-bold text-white/60 uppercase mb-1">Destaque do Período</p>
         <p className="text-sm font-bold text-white leading-tight">
           O melhor vendedor é <span className="underline">{leaderboard[0]?.seller_name || '...'}</span> com {leaderboard[0]?.total_sales || 0} ordens.
         </p>
      </Card>
    </div>
  );
}
