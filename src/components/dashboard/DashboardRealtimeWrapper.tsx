"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { getDashboardDataAction } from "../../actions/dashboard";
import type { DashboardData, Timeframe } from "../../types";

import DashboardMetrics from "./DashboardMetrics";
import DashboardRanking from "./DashboardRanking";
import DashboardActivityLog from "./DashboardActivityLog";
import DashboardConversion from "./DashboardConversion";
import DashboardGoals from "./DashboardGoals";
import DashboardQuickAction from "./DashboardQuickAction";
import ErrorState from "../ui/ErrorState";

type DashboardRealtimeWrapperProps = {
  initialData: DashboardData;
  companyId: string;
  timeframe: Timeframe;
  currentMonth: string;
};

export default function DashboardRealtimeWrapper({
  initialData,
  companyId,
  timeframe,
  currentMonth,
}: DashboardRealtimeWrapperProps) {
  const [data, setData] = useState<DashboardData>(initialData);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    // Subscribe to sales table changes for realtime updates
    const channel = supabase
      .channel(`dashboard-realtime-${companyId}`)
      .on(
        "postgres_changes",
        {
          event: "*", // INSERT, UPDATE, DELETE
          schema: "public",
          table: "sales",
          filter: `company_id=eq.${companyId}`,
        },
        async (payload) => {
          console.log("[Realtime] Sales change detected:", payload.eventType);
          
          // Refresh dashboard data when sales change
          setIsRefreshing(true);
          const { data: newData, error } = await getDashboardDataAction(timeframe);
          
          if (!error && newData) {
            setData(newData);
          }
          
          setIsRefreshing(false);
        }
      )
      .subscribe((status) => {
        console.log("[Realtime] Subscription status:", status);
      });

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, [companyId, timeframe]);

  const { leaderboard, metrics } = data;

  return (
    <>
      {isRefreshing && (
        <div className="fixed top-4 right-4 z-50 bg-brand-primary text-white px-4 py-2 rounded-lg shadow-lg animate-in fade-in slide-in-from-top duration-300 flex items-center gap-2">
          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold">Atualizando placar...</span>
        </div>
      )}

      <div className="grid gap-6 grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-12">
          <DashboardMetrics leaderboard={leaderboard} metrics={metrics as any} />
        </div>

        <div className="md:col-span-8">
          <DashboardRanking leaderboard={leaderboard} />
        </div>

        <div className="md:col-span-4">
          <DashboardConversion companyId={companyId} timeframe={timeframe} />
        </div>

        <div className="md:col-span-8">
          <DashboardGoals month={currentMonth} />
        </div>

        <div className="md:col-span-4">
          <DashboardQuickAction />
        </div>

        <div className="md:col-span-12">
          <DashboardActivityLog leaderboard={leaderboard} />
        </div>
      </div>
    </>
  );
}
