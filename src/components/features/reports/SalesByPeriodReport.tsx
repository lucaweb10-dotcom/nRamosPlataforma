"use client";

import { useState, useEffect } from "react";
import { Calendar, Download, Loader2, TrendingUp } from "lucide-react";
import { getSalesAction } from "@/actions/sales";
import type { Sale } from "@/types";

export default function SalesByPeriodReport() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [groupBy, setGroupBy] = useState<"day" | "week" | "month">("month");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const { data, error } = await getSalesAction();
    if (!error && data) {
      setSales(data.filter(s => s.status !== "CANCELADO"));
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
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const groupSalesByPeriod = () => {
    const grouped: Record<string, { count: number; revenue: number; sales: Sale[] }> = {};

    sales.forEach((sale) => {
      const date = new Date(sale.sale_date || sale.created_at);
      let key = "";

      if (groupBy === "day") {
        key = date.toISOString().slice(0, 10);
      } else if (groupBy === "week") {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().slice(0, 10);
      } else {
        key = date.toISOString().slice(0, 7);
      }

      if (!grouped[key]) {
        grouped[key] = { count: 0, revenue: 0, sales: [] };
      }

      grouped[key].count += 1;
      grouped[key].revenue += (sale.sale_value || 0) + (sale.insurance_value || 0);
      grouped[key].sales.push(sale);
    });

    return Object.entries(grouped)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 12);
  };

  const periodData = groupSalesByPeriod();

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
          <h2 className="text-xl font-bold text-[#DADADA]">Vendas por Período</h2>
          <p className="text-sm text-[#A8B0AD]">Análise temporal de vendas</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#FB3640] hover:bg-[#FB3640]/90 rounded-lg text-white text-sm font-semibold transition-all">
          <Download className="w-4 h-4" />
          Exportar PDF
        </button>
      </div>

      {/* GROUP BY SELECTOR */}
      <div className="flex gap-2">
        {[
          { value: "day", label: "Diário" },
          { value: "week", label: "Semanal" },
          { value: "month", label: "Mensal" },
        ].map((option) => (
          <button
            key={option.value}
            onClick={() => setGroupBy(option.value as typeof groupBy)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              groupBy === option.value
                ? "bg-[#FB3640] text-white"
                : "bg-[#0E1F18] text-[#A8B0AD] hover:bg-[#19352D]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* PERIOD TABLE */}
      <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] overflow-hidden">
        <div className="p-6 border-b border-[#19352D]">
          <h3 className="text-base font-bold text-[#DADADA]">Histórico de Vendas</h3>
        </div>
        
        {periodData.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="w-12 h-12 text-[#A8B0AD] opacity-30 mx-auto mb-4" />
            <p className="text-[#A8B0AD]">Nenhuma venda no período</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#071A13]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Período
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Vendas
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Receita
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Ticket Médio
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Tendência
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19352D]">
                {periodData.map(([period, data], index) => {
                  const avgTicket = data.count > 0 ? data.revenue / data.count : 0;
                  const prevData = periodData[index + 1];
                  const trend = prevData ? ((data.revenue - prevData[1].revenue) / prevData[1].revenue) * 100 : 0;
                  
                  return (
                    <tr key={period} className="hover:bg-[#0E1F18]/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-semibold text-[#DADADA]">
                          {groupBy === "day" && formatDate(period)}
                          {groupBy === "week" && `Semana de ${formatDate(period)}`}
                          {groupBy === "month" && new Date(period + "-01").toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-semibold text-[#3FA7FF]">{data.count}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-semibold text-[#2ECC71]">
                          {formatCurrency(data.revenue)}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-[#A8B0AD]">
                          {formatCurrency(avgTicket)}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {prevData && (
                          <div className="flex items-center gap-1">
                            <TrendingUp className={`w-4 h-4 ${trend >= 0 ? 'text-[#2ECC71]' : 'text-[#FB3640] rotate-180'}`} />
                            <span className={`text-sm font-semibold ${trend >= 0 ? 'text-[#2ECC71]' : 'text-[#FB3640]'}`}>
                              {Math.abs(trend).toFixed(1)}%
                            </span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
