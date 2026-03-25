"use client";

import { useEffect, useState } from "react";
import { Trophy, TrendingUp, Zap } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import type { GamificationEntry } from "@/actions/gamification";

interface GamificationWidgetProps {
  initialEntries: GamificationEntry[];
  userId?: string;
  companyId?: string;
}

export default function GamificationWidget({ initialEntries, userId, companyId }: GamificationWidgetProps) {
  const [entries, setEntries] = useState<GamificationEntry[]>(initialEntries);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!companyId) return;

    const supabase = createClient();
    let mounted = true;

    const channel = supabase
      .channel("gamification-widget")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "sales",
        },
        async () => {
          if (!mounted) return;

          setIsLive(true);

          const { data, error } = await supabase
            .from("gamification_leaderboard")
            .select("*")
            .eq("company_id", companyId)
            .order("total_points", { ascending: false })
            .limit(3);

          if (!error && data && mounted) {
            setEntries(data as GamificationEntry[]);
          }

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

  const topThree = entries.slice(0, 3);

  return (
    <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-[#FB3640] to-[#FB3640]/80 rounded-lg">
            <Trophy className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#DADADA]">Top 3 do Mês</h3>
            <p className="text-xs text-[#A8B0AD]">Ranking de vendas</p>
          </div>
        </div>

        {isLive && (
          <div className="flex items-center gap-1 px-2 py-1 bg-[#2ECC71]/10 border border-[#2ECC71]/30 rounded">
            <Zap className="w-3 h-3 text-[#2ECC71]" />
            <span className="text-xs font-semibold text-[#2ECC71]">Live</span>
          </div>
        )}
      </div>

      <div className="space-y-3 mb-4">
        {topThree.map((entry, index) => {
          const position = index + 1;
          const isCurrentUser = entry.seller_id === userId;
          const medals = ["🥇", "🥈", "🥉"];

          return (
            <div
              key={entry.seller_id}
              className={`flex items-center gap-3 p-3 rounded-lg ${
                isCurrentUser
                  ? "bg-[#FB3640]/10 border border-[#FB3640]/30"
                  : "bg-[#071A13] border border-[#19352D]"
              }`}
            >
              <span className="text-2xl">{medals[index]}</span>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-[#DADADA] truncate">
                    {entry.seller_name}
                  </p>
                  {isCurrentUser && (
                    <span className="px-1.5 py-0.5 bg-[#FB3640] text-white text-xs font-semibold rounded">
                      Você
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#A8B0AD]">{entry.total_sales} vendas</p>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-[#2ECC71]" />
                  <p className="text-lg font-black text-[#DADADA]">
                    {entry.total_points}
                  </p>
                </div>
                <p className="text-xs text-[#A8B0AD]">pts</p>
              </div>
            </div>
          );
        })}
      </div>

      <Link
        href="/gamification"
        className="block w-full py-2 text-center text-sm font-semibold text-[#FB3640] hover:text-[#FB3640]/80 transition-colors"
      >
        Ver ranking completo →
      </Link>
    </div>
  );
}
