import { User } from "lucide-react";
import StateSection from "../ui/StateSection";
import Card from "../ui/Card";
import DashboardPodium from "./DashboardPodium";
import DashboardChart from "./DashboardChart";
import { LeaderboardEntry } from "../../types";

interface DashboardRankingProps {
  leaderboard: LeaderboardEntry[];
}

export default function DashboardRanking({ leaderboard }: DashboardRankingProps) {
  const totalRevenue = leaderboard.reduce((acc, curr) => acc + Number(curr.revenue || 0), 0);
  const chartData = leaderboard.length > 0 
    ? leaderboard.map(l => ({ name: l.seller_name.split(' ')[0], value: l.total_points }))
    : [{ name: "Sem dados", value: 0 }];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white/[0.02] p-6 rounded-[3rem] border border-white/5 backdrop-blur-sm shadow-2xl">
       <div className="lg:col-span-5 flex flex-col items-center justify-center min-h-[600px] relative overflow-hidden border-r border-white/5 pr-4">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-primary/5 blur-[120px] rounded-full -z-10" />
         <div className="w-full h-full flex items-end justify-center pb-6 overflow-visible">
           <DashboardPodium leaders={leaderboard} />
         </div>
       </div>

       <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-4">
             <p className="text-[10px] font-black uppercase tracking-[0.3em] text-text-secondary/60">Quadro de Líderes</p>
             <div className="flex gap-8 text-[10px] font-bold uppercase tracking-widest text-text-secondary/40">
                <span>Vendedor</span>
                <span className="ml-auto">Receita</span>
                <span className="w-16 text-right">%</span>
             </div>
          </div>

          <div className="space-y-4 max-h-[480px] overflow-y-auto pr-2 custom-scrollbar">
            <StateSection
              isEmpty={leaderboard.length === 0}
              emptyTitle="Aguardando Dados"
              emptyDescription="Registre novas vendas para iniciar o quadro de lideres deste periodo."
              emptyIcon={<User size={40} />}
            >
              {leaderboard.map((seller, idx) => {
                const percentage = totalRevenue > 0 ? (Number(seller.revenue) / totalRevenue) * 100 : 0;
                return (
                  <div key={seller.profile_id} className="group flex items-center gap-4 animate-in slide-in-from-right duration-500" style={{ animationDelay: `${idx * 50}ms` }}>
                    <span className="text-xs font-black text-text-secondary/20 w-4">{idx + 1}</span>
                    
                    <div className="h-10 w-10 rounded-full border-2 border-white/10 overflow-hidden bg-surface-soft shrink-0">
                       {seller.avatar_url ? (
                         <img src={seller.avatar_url} className="h-full w-full object-cover" alt={seller.seller_name} />
                       ) : (
                         <div className="h-full w-full flex items-center justify-center text-[10px] font-bold text-text-secondary uppercase">
                           {seller.seller_name.charAt(0)}
                         </div>
                       )}
                    </div>

                    <div className="flex-1">
                      <div className="flex justify-between mb-1.5">
                        <span className="text-xs font-bold text-text-primary group-hover:text-brand-primary transition-colors">{seller.seller_name}</span>
                        <span className="text-xs font-black text-text-primary">R$ {Number(seller.revenue).toLocaleString('pt-BR')}</span>
                      </div>
                      <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                         <div 
                           className="h-full bg-brand-primary rounded-full transition-all duration-1000 ease-out shadow-lg shadow-brand-primary/20" 
                           style={{ width: `${percentage}%` }}
                         />
                      </div>
                    </div>

                    <span className="text-[10px] font-black text-text-secondary/40 w-12 text-right">
                      {percentage.toFixed(1)}%
                    </span>
                  </div>
                )
              })}
            </StateSection>
          </div>

          <Card className="bg-white/[0.02] border-white/5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-text-secondary/60">Pontuacao Por Vendedor</h3>
              <span className="text-[10px] font-semibold text-text-secondary/50">Top 5</span>
            </div>
            <DashboardChart data={chartData} />
          </Card>
       </div>
    </div>
  );
}
