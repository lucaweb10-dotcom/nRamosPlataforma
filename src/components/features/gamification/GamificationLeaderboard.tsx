"use client";

import { useEffect, useState } from "react";
import { Trophy, Medal, Award, TrendingUp, Zap, Star, Crown } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { GamificationEntry } from "@/actions/gamification";

interface GamificationLeaderboardProps {
  initialEntries: GamificationEntry[];
  currentMonth: string;
  userPosition?: number;
  userPoints?: number;
  userId?: string;
  companyId?: string;
}

export default function GamificationLeaderboard({
  initialEntries,
  currentMonth,
  userPosition,
  userPoints,
  userId,
  companyId,
}: GamificationLeaderboardProps) {
  const [entries, setEntries] = useState<GamificationEntry[]>(initialEntries);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!companyId) return;

    const supabase = createClient();
    let mounted = true;

    // Subscribe to realtime changes on sales table
    const channel = supabase
      .channel("gamification-realtime")
      .on(
        "postgres_changes",
        {
          event: "*", // INSERT, UPDATE, DELETE
          schema: "public",
          table: "sales",
        },
        async (payload) => {
          if (!mounted) return;

          setIsLive(true);

          // Refresh leaderboard data with company_id filter for security
          const { data, error } = await supabase
            .from("gamification_leaderboard")
            .select("*")
            .eq("company_id", companyId)
            .order("total_points", { ascending: false })
            .order("total_revenue", { ascending: false });

          if (!error && data && mounted) {
            setEntries(data as GamificationEntry[]);
          }

          // Remove live indicator after animation
          setTimeout(() => {
            if (mounted) setIsLive(false);
          }, 2000);
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, [companyId]);

  const getRankIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Crown className="w-6 h-6 text-[#FFD700]" />;
      case 2:
        return <Medal className="w-6 h-6 text-[#C0C0C0]" />;
      case 3:
        return <Award className="w-6 h-6 text-[#CD7F32]" />;
      default:
        return null;
    }
  };

  const getRankColor = (position: number) => {
    switch (position) {
      case 1:
        return "from-[#FFD700]/20 to-[#FFA500]/20 border-[#FFD700]/30";
      case 2:
        return "from-[#C0C0C0]/20 to-[#A8A8A8]/20 border-[#C0C0C0]/30";
      case 3:
        return "from-[#CD7F32]/20 to-[#B8860B]/20 border-[#CD7F32]/30";
      default:
        return "from-[#0E1F18] to-[#071A13] border-[#19352D]";
    }
  };

  const getPositionBadge = (position: number) => {
    if (position <= 3) {
      return (
        <div className="flex items-center gap-2">
          {getRankIcon(position)}
          <span className="text-2xl font-black text-[#DADADA]">#{position}</span>
        </div>
      );
    }
    return <span className="text-xl font-bold text-[#A8B0AD]">#{position}</span>;
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-[#FB3640] to-[#FB3640]/80 rounded-xl">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#DADADA]">Ranking de Vendas</h2>
              <p className="text-sm text-[#A8B0AD]">{currentMonth}</p>
            </div>
          </div>
        </div>

        {/* LIVE INDICATOR */}
        {isLive && (
          <div className="flex items-center gap-2 px-4 py-2 bg-[#2ECC71]/10 border border-[#2ECC71]/30 rounded-lg animate-pulse">
            <Zap className="w-4 h-4 text-[#2ECC71]" />
            <span className="text-sm font-semibold text-[#2ECC71]">Atualizado</span>
          </div>
        )}
      </div>

      {/* USER STATS CARD */}
      {userPosition && userPoints !== undefined && (
        <div className="bg-gradient-to-br from-[#FB3640]/10 to-[#FB3640]/5 border-2 border-[#FB3640]/30 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider mb-1">
                Sua Posição
              </p>
              <div className="flex items-center gap-4">
                {getPositionBadge(userPosition)}
                <div className="h-8 w-px bg-[#19352D]" />
                <div>
                  <p className="text-xs text-[#A8B0AD]">Pontos</p>
                  <p className="text-2xl font-black text-[#DADADA]">{userPoints.toLocaleString("pt-BR")}</p>
                </div>
              </div>
            </div>
            <Star className="w-12 h-12 text-[#FB3640] opacity-20" />
          </div>
        </div>
      )}

      {/* LEADERBOARD */}
      <div className="space-y-3">
        {entries.length === 0 ? (
          <div className="bg-[#0E1F18] rounded-xl border border-[#19352D] p-12 text-center">
            <Trophy className="w-16 h-16 text-[#A8B0AD] opacity-30 mx-auto mb-4" />
            <p className="text-[#A8B0AD]">Nenhuma venda registrada este mês</p>
          </div>
        ) : (
          entries.map((entry, index) => {
            const position = index + 1;
            const isCurrentUser = entry.seller_id === userId;

            return (
              <div
                key={entry.seller_id}
                className={`bg-gradient-to-br ${getRankColor(position)} rounded-xl border-2 p-4 transition-all hover:scale-[1.02] ${
                  isCurrentUser ? "ring-2 ring-[#FB3640]/50" : ""
                }`}
              >
                <div className="flex items-center gap-4">
                  {/* POSITION */}
                  <div className="flex-shrink-0 w-16 text-center">
                    {getPositionBadge(position)}
                  </div>

                  {/* AVATAR */}
                  <div className="flex-shrink-0">
                    {entry.avatar_url ? (
                      <img
                        src={entry.avatar_url}
                        alt={entry.seller_name}
                        className="w-12 h-12 rounded-full border-2 border-[#19352D] object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FB3640] to-[#FB3640]/80 flex items-center justify-center text-white font-bold text-lg border-2 border-[#19352D]">
                        {entry.seller_name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* INFO */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-base font-bold text-[#DADADA] truncate">
                        {entry.seller_name}
                      </h3>
                      {isCurrentUser && (
                        <span className="px-2 py-0.5 bg-[#FB3640] text-white text-xs font-semibold rounded">
                          Você
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-[#A8B0AD]">
                      <span>{entry.total_sales} vendas</span>
                      <span>•</span>
                      <span>
                        {entry.total_revenue.toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })}
                      </span>
                    </div>
                  </div>

                  {/* POINTS */}
                  <div className="flex-shrink-0 text-right">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-[#2ECC71]" />
                      <div>
                        <p className="text-xs text-[#A8B0AD]">Pontos</p>
                        <p className="text-2xl font-black text-[#DADADA]">
                          {entry.total_points.toLocaleString("pt-BR")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
