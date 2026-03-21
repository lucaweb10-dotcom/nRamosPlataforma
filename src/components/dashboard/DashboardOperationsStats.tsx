"use client";

import { useMemo } from "react";
import { Calendar, CheckCircle2, Clock, TrendingUp } from "lucide-react";
import type { SaleOperation } from "@/types";

interface DashboardOperationsStatsProps {
  operations: SaleOperation[];
}

export default function DashboardOperationsStats({ operations }: DashboardOperationsStatsProps) {
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const total = operations.length;
    const completed = operations.filter(
      (op) => op.packing_done && op.disassembly_done && op.delivery_done
    ).length;
    const pending = total - completed;
    const todayOps = operations.filter((op) => {
      if (!op.scheduled_date) return false;
      const opDate = new Date(op.scheduled_date);
      opDate.setHours(0, 0, 0, 0);
      return opDate.getTime() === today.getTime();
    }).length;

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, pending, todayOps, completionRate };
  }, [operations]);

  const statCards = [
    {
      label: "Total de Operações",
      value: stats.total,
      icon: Calendar,
      color: "text-[#3FA7FF]",
      bgColor: "bg-[#3FA7FF]/10",
    },
    {
      label: "Concluídas",
      value: stats.completed,
      icon: CheckCircle2,
      color: "text-[#2ECC71]",
      bgColor: "bg-[#2ECC71]/10",
    },
    {
      label: "Pendentes",
      value: stats.pending,
      icon: Clock,
      color: "text-[#F5A524]",
      bgColor: "bg-[#F5A524]/10",
    },
    {
      label: "Hoje",
      value: stats.todayOps,
      icon: TrendingUp,
      color: "text-[#FB3640]",
      bgColor: "bg-[#FB3640]/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((stat) => (
        <div
          key={stat.label}
          className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-4 hover:border-[#19352D]/60 transition-colors"
        >
          <div className="flex items-center justify-between mb-3">
            <div className={`p-2 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            {stat.label === "Concluídas" && stats.total > 0 && (
              <span className="text-xs font-medium text-[#2ECC71]">
                {stats.completionRate}%
              </span>
            )}
          </div>
          <p className="text-2xl font-bold text-[#DADADA] mb-1">{stat.value}</p>
          <p className="text-sm text-[#A8B0AD]">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
