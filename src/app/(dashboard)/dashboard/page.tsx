import { Suspense } from "react";
import ErrorState from "../../../components/ui/ErrorState";
import { getDashboardDataAction } from "../../../actions/dashboard";

import DashboardHeader from "../../../components/dashboard/DashboardHeader";
import DashboardMetrics from "../../../components/dashboard/DashboardMetrics";
import DashboardRanking from "../../../components/dashboard/DashboardRanking";
import DashboardActivityLog from "../../../components/dashboard/DashboardActivityLog";
import DashboardQuickAction from "../../../components/dashboard/DashboardQuickAction";

export const revalidate = 0; 

type Timeframe = "DAY" | "WEEK" | "MONTH" | "YEAR";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const timeframe = (resolvedSearchParams.timeframe as Timeframe) || "MONTH";

  try {
    const { data, error } = await getDashboardDataAction(timeframe);

    if (error || !data) {
      return (
        <section className="space-y-8 animate-in fade-in duration-1000 pb-20">
          <Suspense fallback={<div className="h-20 w-full animate-pulse bg-white/5 rounded-2xl" />}>
            <DashboardHeader />
          </Suspense>
          <ErrorState
            message={error || "Erro ao carregar os dados"}
            onRetry={undefined}
            className="mx-auto w-full max-w-xl"
          />
        </section>
      );
    }

    const { leaderboard, metrics } = data;

    return (
      <section className="space-y-8 animate-in fade-in duration-1000 pb-20">
        <Suspense fallback={<div className="h-20 w-full animate-pulse bg-white/5 rounded-2xl" />}>
          <DashboardHeader />
        </Suspense>

        <div className="grid gap-6 grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-12">
            <DashboardMetrics leaderboard={leaderboard} metrics={metrics as any} />
          </div>

          <div className="md:col-span-12">
            <DashboardRanking leaderboard={leaderboard} />
          </div>

          <div className="md:col-span-8">
            <DashboardActivityLog leaderboard={leaderboard} />
          </div>

          <div className="md:col-span-4">
            <DashboardQuickAction />
          </div>
        </div>
      </section>
    );
  } catch (err: any) {
    console.error("Erro fatal Dashboard:", err);
    return (
      <section className="space-y-8 animate-in fade-in duration-1000 pb-20">
        <Suspense fallback={<div className="h-20 w-full animate-pulse bg-white/5 rounded-2xl" />}>
          <DashboardHeader />
        </Suspense>
        <ErrorState
          message="Falha na conexão com o servidor."
          onRetry={undefined}
          className="mx-auto w-full max-w-xl"
        />
      </section>
    );
  }
}
