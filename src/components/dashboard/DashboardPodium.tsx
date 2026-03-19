import { Trophy, Medal } from "lucide-react";
import { LeaderboardEntry } from "../../types";
import { PODIUM_TONE_CLASSES } from "../../lib/design/colors";

type PodiumProps = {
  leaders: LeaderboardEntry[];
};

export default function Podium({ leaders }: PodiumProps) {
  // Garantir 3 posições e reordenar visual: [2, 1, 3]
  const top3 = [leaders[0] || null, leaders[1] || null, leaders[2] || null];
  const displayOrder = [top3[1], top3[0], top3[2]];

  return (
    <div className="flex items-end justify-center h-[520px] w-full max-w-2xl mx-auto px-10 overflow-visible">
      <div className="grid grid-cols-3 gap-4 md:gap-8 items-end w-full">
        {displayOrder.map((leader, index) => {
          const isFirst = index === 1;
          const isSecond = index === 0;
          const position = isFirst ? 1 : isSecond ? 2 : 3;
          const tone = isFirst ? PODIUM_TONE_CLASSES.first : isSecond ? PODIUM_TONE_CLASSES.second : PODIUM_TONE_CLASSES.third;

          if (!leader) {
            return (
              <div key={`empty-${position}`} className={`flex flex-col items-center justify-end rounded-t-[2.5rem] border border-dashed border-white/10 bg-white/[0.01] transition-all duration-700 w-full ${isFirst ? 'h-[280px]' : 'h-[200px]'}`}>
                <div className="mb-10 flex flex-col items-center opacity-10">
                  <Medal size={24} />
                  <span className="mt-2 text-[10px] font-black uppercase tracking-[0.2em]">{position}º</span>
                </div>
              </div>
            );
          }

          return (
            <div key={leader.profile_id} className="flex flex-col items-center w-full animate-in fade-in slide-in-from-bottom-20 duration-1000 relative">
              <div className="relative mb-6 transition-all duration-500 hover:scale-110 z-20">
                <div className={`h-16 w-16 md:h-24 md:w-24 rounded-full border-[6px] shadow-2xl flex items-center justify-center overflow-hidden ${tone.avatarBorder}`}>
                  {leader.avatar_url ? (
                    <img src={leader.avatar_url} alt={leader.seller_name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-surface-soft flex items-center justify-center text-text-primary font-bold text-3xl uppercase">
                      {leader.seller_name.charAt(0)}
                    </div>
                  )}
                </div>
                <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 flex h-8 w-8 items-center justify-center rounded-full text-white font-black text-xs shadow-2xl ring-4 ring-bg-primary ${tone.badge}`}>
                  {position}º
                </div>
              </div>

              <div className={`relative flex flex-col items-center justify-start pt-10 rounded-t-[3rem] shadow-[0_-20px_60px_-12px_rgba(0,0,0,0.8)] transition-all duration-700 w-full ${isFirst ? 'h-[280px]' : 'h-[200px]'} ${tone.pedestal}`}>
                <div className="px-1 w-full text-center">
                  <p className="text-[9px] md:text-[11px] font-black uppercase tracking-tighter text-white leading-none mb-2 truncate">
                    {leader.seller_name.split(' ')[0]}
                  </p>
                  <p className="text-[13px] md:text-[20px] font-black text-white tracking-tighter leading-none">
                    <span className="text-[10px] font-medium mr-0.5 opacity-70">R$</span>
                    {(Number(leader.revenue) || 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
                  </p>
                  <p className="mt-2 text-[8px] md:text-[9px] font-bold text-white/40 uppercase tracking-widest italic">
                    {leader.total_points} PONTOS
                  </p>
                </div>
                <div className="mt-auto mb-10 flex flex-col items-center opacity-30">
                   {isFirst ? <Trophy size={40} /> : <Medal size={28} />}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
