"use client";

import { useState, useEffect } from "react";
import { PieChart, Download, Loader2, DollarSign, TrendingUp, Package } from "lucide-react";
import { getSalesAction } from "@/actions/sales";
import type { Sale } from "@/types";

export default function FinancialReport() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState<"month" | "quarter" | "year">("month");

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

  const totalRevenue = sales.reduce((sum, sale) => sum + (sale.sale_value || 0), 0);
  const totalInsurance = sales.reduce((sum, sale) => sum + (sale.insurance_value || 0), 0);
  const totalCost = sales.reduce((sum, sale) => sum + (sale.estimated_cost || 0), 0);
  const totalProfit = sales.reduce((sum, sale) => sum + (sale.profit || 0), 0);
  const averageTicket = sales.length > 0 ? totalRevenue / sales.length : 0;
  const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  const salesByType = {
    residencial: sales.filter(s => s.move_type === "RESIDENCIAL"),
    comercial: sales.filter(s => s.move_type === "COMERCIAL"),
    interestadual: sales.filter(s => s.move_type === "INTERESTADUAL"),
  };

  const revenueByType = {
    residencial: salesByType.residencial.reduce((sum, s) => sum + (s.sale_value || 0), 0),
    comercial: salesByType.comercial.reduce((sum, s) => sum + (s.sale_value || 0), 0),
    interestadual: salesByType.interestadual.reduce((sum, s) => sum + (s.sale_value || 0), 0),
  };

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
          <h2 className="text-xl font-bold text-[#DADADA]">Relatório Financeiro</h2>
          <p className="text-sm text-[#A8B0AD]">Faturamento, ticket médio e análise financeira</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#FB3640] hover:bg-[#FB3640]/90 rounded-lg text-white text-sm font-semibold transition-all">
          <Download className="w-4 h-4" />
          Exportar PDF
        </button>
      </div>

      {/* PERIOD SELECTOR */}
      <div className="flex gap-2">
        {[
          { value: "month", label: "Mês" },
          { value: "quarter", label: "Trimestre" },
          { value: "year", label: "Ano" },
        ].map((p) => (
          <button
            key={p.value}
            onClick={() => setPeriod(p.value as typeof period)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              period === p.value
                ? "bg-[#FB3640] text-white"
                : "bg-[#0E1F18] text-[#A8B0AD] hover:bg-[#19352D]"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* FINANCIAL METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#2ECC71]/10 rounded-lg">
              <DollarSign className="w-5 h-5 text-[#2ECC71]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Receita Total</p>
          </div>
          <p className="text-3xl font-black text-[#DADADA]">{formatCurrency(totalRevenue)}</p>
        </div>

        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#3FA7FF]/10 rounded-lg">
              <TrendingUp className="w-5 h-5 text-[#3FA7FF]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Ticket Médio</p>
          </div>
          <p className="text-3xl font-black text-[#DADADA]">{formatCurrency(averageTicket)}</p>
        </div>

        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#F5A524]/10 rounded-lg">
              <Package className="w-5 h-5 text-[#F5A524]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Seguros</p>
          </div>
          <p className="text-3xl font-black text-[#DADADA]">{formatCurrency(totalInsurance)}</p>
        </div>

        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#FB3640]/10 rounded-lg">
              <DollarSign className="w-5 h-5 text-[#FB3640]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Custos</p>
          </div>
          <p className="text-3xl font-black text-[#DADADA]">{formatCurrency(totalCost)}</p>
        </div>

        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#2ECC71]/10 rounded-lg">
              <TrendingUp className="w-5 h-5 text-[#2ECC71]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Lucro</p>
          </div>
          <p className="text-3xl font-black text-[#2ECC71]">{formatCurrency(totalProfit)}</p>
        </div>

        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#3FA7FF]/10 rounded-lg">
              <PieChart className="w-5 h-5 text-[#3FA7FF]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Margem</p>
          </div>
          <p className="text-3xl font-black text-[#DADADA]">{profitMargin.toFixed(1)}%</p>
        </div>
      </div>

      {/* REVENUE BY TYPE */}
      <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-6">
        <h3 className="text-base font-bold text-[#DADADA] mb-4">Receita por Tipo de Mudança</h3>
        <div className="space-y-4">
          {[
            { label: "Residencial", value: revenueByType.residencial, count: salesByType.residencial.length, color: "#3FA7FF" },
            { label: "Comercial", value: revenueByType.comercial, count: salesByType.comercial.length, color: "#F5A524" },
            { label: "Interestadual", value: revenueByType.interestadual, count: salesByType.interestadual.length, color: "#2ECC71" },
          ].map((type) => {
            const percentage = totalRevenue > 0 ? (type.value / totalRevenue) * 100 : 0;
            return (
              <div key={type.label}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: type.color }} />
                    <span className="text-sm font-semibold text-[#DADADA]">{type.label}</span>
                    <span className="text-xs text-[#A8B0AD]">({type.count} vendas)</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#DADADA]">{formatCurrency(type.value)}</p>
                    <p className="text-xs text-[#A8B0AD]">{percentage.toFixed(1)}%</p>
                  </div>
                </div>
                <div className="relative w-full bg-[#071A13] rounded-full h-2 overflow-hidden">
                  <div
                    className="absolute top-0 left-0 h-full rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%`, backgroundColor: type.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
