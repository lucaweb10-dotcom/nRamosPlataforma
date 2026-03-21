import { Suspense } from "react";
import ErrorState from "../../../components/ui/ErrorState";
import { getDashboardDataAction } from "../../../actions/dashboard";
import { createClient } from "../../../lib/supabase/server";
import { createAdminClient } from "../../../lib/supabase/admin";

import DashboardHeader from "../../../components/dashboard/DashboardHeader";
import DashboardRealtimeWrapper from "../../../components/dashboard/DashboardRealtimeWrapper";

export const revalidate = 0; 

type Timeframe = "DAY" | "WEEK" | "MONTH" | "YEAR";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const timeframe = (resolvedSearchParams.timeframe as Timeframe) || "MONTH";

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  let companyId = "";
  if (user) {
    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id")
      .eq("id", user.id)
      .single();
    companyId = profile?.company_id || "";
  }

  const currentMonth = new Date().toISOString().slice(0, 7) + "-01";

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

    return (
      <section className="space-y-8 animate-in fade-in duration-1000 pb-20">
        <Suspense fallback={<div className="h-20 w-full animate-pulse bg-white/5 rounded-2xl" />}>
          <DashboardHeader />
        </Suspense>

        <DashboardRealtimeWrapper
          initialData={data}
          companyId={companyId}
          timeframe={timeframe}
          currentMonth={currentMonth}
        />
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
