"use client";

import { useState, useEffect } from "react";
import { Target, Download, Loader2, TrendingUp, TrendingDown } from "lucide-react";
import { getAllGoalsAction } from "@/actions/goals";

type Goal = {
  id: string;
  title: string;
  target_value: number;
  current_value: number;
  start_date: string;
  end_date: string;
  type: "INDIVIDUAL" | "COMPANY";
  status: string;
  assigned_name?: string;
  show_on_dashboard?: boolean;
  assigned_to?: string;
  include_insurance?: boolean;
  seller?: { full_name: string };
};

export default function PerformanceReport() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const { data, error } = await getAllGoalsAction();
    if (!error && data) {
      setGoals(data);
    }
    setIsLoading(false);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  };

  const totalGoals = goals.length;
  const achievedGoals = goals.filter(g => (g.current_value / g.target_value) >= 1).length;
  const inProgressGoals = goals.filter(g => {
    const progress = g.current_value / g.target_value;
    return progress >= 0.5 && progress < 1;
  }).length;
  const behindGoals = goals.filter(g => (g.current_value / g.target_value) < 0.5).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-[#FB3640] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#DADADA]">Performance de Metas</h2>
          <p className="text-sm text-[#A8B0AD]">Acompanhamento de metas individuais e da equipe</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#FB3640] hover:bg-[#FB3640]/90 rounded-lg text-white text-sm font-semibold transition-all">
          <Download className="w-4 h-4" />
          Exportar PDF
        </button>
      </div>

      {/* METRICS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#3FA7FF]/10 rounded-lg">
              <Target className="w-5 h-5 text-[#3FA7FF]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Total de Metas</p>
          </div>
          <p className="text-3xl font-black text-[#DADADA]">{totalGoals}</p>
        </div>

        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#2ECC71]/10 rounded-lg">
              <TrendingUp className="w-5 h-5 text-[#2ECC71]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Atingidas</p>
          </div>
          <p className="text-3xl font-black text-[#2ECC71]">{achievedGoals}</p>
        </div>

        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#F5A524]/10 rounded-lg">
              <Target className="w-5 h-5 text-[#F5A524]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Em Progresso</p>
          </div>
          <p className="text-3xl font-black text-[#F5A524]">{inProgressGoals}</p>
        </div>

        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#FB3640]/10 rounded-lg">
              <TrendingDown className="w-5 h-5 text-[#FB3640]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Abaixo</p>
          </div>
          <p className="text-3xl font-black text-[#FB3640]">{behindGoals}</p>
        </div>
      </div>

      {/* GOALS TABLE */}
      <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] overflow-hidden">
        <div className="p-6 border-b border-[#19352D]">
          <h3 className="text-base font-bold text-[#DADADA]">Detalhamento de Metas</h3>
        </div>
        
        {goals.length === 0 ? (
          <div className="p-12 text-center">
            <Target className="w-12 h-12 text-[#A8B0AD] opacity-30 mx-auto mb-4" />
            <p className="text-[#A8B0AD]">Nenhuma meta cadastrada</p>
          </div>
        ) : (
          <div className="space-y-4 p-6">
            {goals.map((goal) => {
              const progress = (goal.current_value / goal.target_value) * 100;
              const isAchieved = progress >= 100;
              const isInProgress = progress >= 50 && progress < 100;
              const isBehind = progress < 50;
              
              const seller = Array.isArray(goal.seller) ? goal.seller[0] : goal.seller;
              
              return (
                <div key={goal.id} className="bg-[#071A13] rounded-lg border border-[#19352D] p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h4 className="text-base font-bold text-[#DADADA] mb-1">{goal.title}</h4>
                      <div className="flex items-center gap-4 text-xs text-[#A8B0AD]">
                        <span>{goal.type === "INDIVIDUAL" ? `Vendedor: ${seller?.full_name || "N/A"}` : "Meta da Empresa"}</span>
                        <span>•</span>
                        <span>{formatDate(goal.start_date)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-2xl font-black ${
                        isAchieved ? "text-[#2ECC71]" : isInProgress ? "text-[#F5A524]" : "text-[#FB3640]"
                      }`}>
                        {progress.toFixed(1)}%
                      </p>
                      <p className="text-xs text-[#A8B0AD]">Progresso</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-[#A8B0AD] mb-1">Meta</p>
                      <p className="text-sm font-semibold text-[#DADADA]">{formatCurrency(goal.target_value)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#A8B0AD] mb-1">Alcançado</p>
                      <p className="text-sm font-semibold text-[#2ECC71]">{formatCurrency(goal.current_value)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#A8B0AD] mb-1">Faltam</p>
                      <p className="text-sm font-semibold text-[#FB3640]">
                        {formatCurrency(Math.max(goal.target_value - goal.current_value, 0))}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="relative w-full bg-[#0E1F18] rounded-full h-2 overflow-hidden">
                    <div
                      className={`absolute top-0 left-0 h-full rounded-full transition-all duration-500 ${
                        isAchieved ? "bg-[#2ECC71]" : isInProgress ? "bg-[#F5A524]" : "bg-[#FB3640]"
                      }`}
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
