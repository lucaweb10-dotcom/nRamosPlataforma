import Card from "../ui/Card";
import { LeaderboardEntry } from "../../types";

interface DashboardActivityLogProps {
  leaderboard: LeaderboardEntry[];
}

export default function DashboardActivityLog({ leaderboard }: DashboardActivityLogProps) {
  return (
    <Card className="bg-[#000F08]/80 border-white/[0.03] overflow-hidden p-0 group h-full">
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-white/[0.01]">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-status-error/40" />
            <div className="h-2.5 w-2.5 rounded-full bg-status-warning/40" />
            <div className="h-2.5 w-2.5 rounded-full bg-status-success/40" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-text-secondary/20 ml-2">Real_Time_Sales.log</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono text-status-success/60">
          <span className="h-1 w-1 rounded-full bg-status-success animate-ping" />
          LIVE_FEED_ACTIVE
        </div>
      </div>
      <div className="p-6 font-mono max-h-[250px] overflow-y-auto">
        {leaderboard.length > 0 ? (
          <div className="space-y-3">
            {leaderboard.slice(0, 8).map((l, idx) => (
              <div key={idx} className="flex items-center gap-4 text-[11px] text-text-secondary/60 animate-in fade-in slide-in-from-left duration-500">
                <span className="text-text-secondary/20">[{new Date().toLocaleTimeString()}]</span>
                <span className="text-status-info">SALE_SYNC</span>
                <span className="text-text-primary font-bold">{l.seller_name}</span>
                <span>registrou nova venda</span>
                <span className="text-status-success font-black">+{l.total_points} PTS</span>
                <span className="hidden md:inline text-text-secondary/20 ml-auto tracking-widest">MD5_HASH_VALID</span>
              </div>
            ))}
          </div>
        ) : (
           <p className="text-center py-10 text-[10px] text-text-secondary/20 uppercase tracking-[0.5em]">Sem atividades recentes...</p>
        )}
      </div>
    </Card>
  );
}
