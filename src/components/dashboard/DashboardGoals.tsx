"use client";

import { useEffect, useState } from "react";
import { Target, TrendingUp, Users } from "lucide-react";
import { getGoalsPerformanceAction, getCompanyGoalAction } from "../../actions/goals";
import type { GoalPerformance, CompanyGoal } from "../../types";

type DashboardGoalsProps = {
  month: string;
};

export default function DashboardGoals({ month }: DashboardGoalsProps) {
  const [performance, setPerformance] = useState<GoalPerformance[]>([]);
  const [companyGoal, setCompanyGoal] = useState<CompanyGoal | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const [perfResult, goalResult] = await Promise.all([
        getGoalsPerformanceAction(month),
        getCompanyGoalAction(month),
      ]);

      if (perfResult.data) setPerformance(perfResult.data);
      if (goalResult.data) setCompanyGoal(goalResult.data);
      setLoading(false);
    }

    loadData();
  }, [month]);

  if (loading) {
    return (
      <div className="rounded-lg bg-surface-card p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-32 rounded bg-surface-soft"></div>
          <div className="h-24 rounded bg-surface-soft"></div>
        </div>
      </div>
    );
  }

  const totalAchieved = performance.reduce((sum, p) => sum + Number(p.achieved_amount), 0);
  const companyAchievementPercentage = companyGoal?.goal_amount
    ? ((totalAchieved / Number(companyGoal.goal_amount)) * 100).toFixed(1)
    : "0";

  return (
    <div className="space-y-6">
      {companyGoal && (
        <div className="rounded-lg bg-surface-card p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-lg bg-brand/10 p-2">
              <Target className="h-5 w-5 text-brand" />
            </div>
            <h3 className="text-lg font-semibold text-text-primary">Meta da Empresa</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-sm text-text-secondary">Meta do Mês</p>
                <p className="text-2xl font-bold text-text-primary">
                  R$ {Number(companyGoal.goal_amount).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-text-secondary">Realizado</p>
                <p className="text-2xl font-bold text-text-primary">
                  R$ {totalAchieved.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">Progresso</span>
                <span className="font-semibold text-text-primary">{companyAchievementPercentage}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-surface-soft">
                <div
                  className="h-full rounded-full bg-brand transition-all duration-500"
                  style={{ width: `${Math.min(Number(companyAchievementPercentage), 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {performance.length > 0 && (
        <div className="rounded-lg bg-surface-card p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-lg bg-status-info/10 p-2">
              <Users className="h-5 w-5 text-status-info" />
            </div>
            <h3 className="text-lg font-semibold text-text-primary">Performance por Vendedor</h3>
          </div>

          <div className="space-y-3">
            {performance.map((seller) => {
              const percentage = Number(seller.achievement_percentage);
              const isAboveGoal = percentage >= 100;

              return (
                <div key={seller.seller_id} className="rounded-lg bg-surface-soft p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-text-primary">{seller.seller_name}</p>
                      {isAboveGoal && <TrendingUp className="h-4 w-4 text-status-success" />}
                    </div>
                    <p className={`text-sm font-semibold ${isAboveGoal ? "text-status-success" : "text-text-secondary"}`}>
                      {percentage.toFixed(1)}%
                    </p>
                  </div>

                  <div className="mb-2 flex items-center justify-between text-sm text-text-secondary">
                    <span>
                      R$ {Number(seller.achieved_amount).toLocaleString("pt-BR", { minimumFractionDigits: 2 })} / R${" "}
                      {Number(seller.goal_amount).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </span>
                    <span>{seller.total_sales} vendas</span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-bg-secondary">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isAboveGoal ? "bg-status-success" : "bg-status-info"
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!companyGoal && performance.length === 0 && (
        <div className="rounded-lg bg-surface-card p-8 text-center">
          <Target className="mx-auto mb-3 h-12 w-12 text-text-secondary opacity-50" />
          <p className="text-text-secondary">Nenhuma meta configurada para este mês</p>
          <p className="mt-1 text-sm text-text-secondary">Configure metas para acompanhar a performance</p>
        </div>
      )}
    </div>
  );
}
