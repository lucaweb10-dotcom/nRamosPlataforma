"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback } from "react";

type Timeframe = "DAY" | "WEEK" | "MONTH" | "YEAR";

export default function DashboardHeader() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const currentTimeframe = (searchParams.get("timeframe") as Timeframe) || "MONTH";

  const setTimeframe = useCallback((t: Timeframe) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("timeframe", t);
    router.push(`${pathname}?${params.toString()}`);
  }, [searchParams, pathname, router]);

  return (
    <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div>
        <h1 className="text-4xl font-black tracking-tighter text-text-primary flex items-center gap-3">
          Ranking <span className="text-xs font-bold uppercase tracking-[0.3em] bg-brand-primary/10 text-brand-primary px-3 py-1 rounded-full border border-brand-primary/20 shadow-lg shadow-brand-primary/5">Elite</span>
        </h1>
        <p className="mt-2 text-sm font-medium text-text-secondary/40 flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-status-success animate-ping" />
          Performance comercial atualizada em tempo real.
        </p>
      </div>
      
      <div className="flex rounded-2xl bg-white/[0.03] p-1.5 border border-white/5 backdrop-blur-sm shadow-inner">
        {(["DAY", "WEEK", "MONTH", "YEAR"] as Timeframe[]).map((t) => (
          <button
            key={t}
            onClick={() => setTimeframe(t)}
            className={`px-6 py-2 text-[10px] font-bold uppercase tracking-widest transition-all duration-300 rounded-xl ${
              currentTimeframe === t 
                ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20 scale-105" 
                : "text-text-secondary/40 hover:text-text-secondary hover:bg-white/5"
            }`}
          >
            {t === "DAY" ? "Hoje" : t === "WEEK" ? "Semana" : t === "MONTH" ? "Mês" : "Ano"}
          </button>
        ))}
      </div>
    </header>
  );
}
