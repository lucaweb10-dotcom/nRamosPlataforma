"use client";

import { useState, useEffect } from "react";
import { BarChart3, DollarSign, Package, TrendingUp, Download, Loader2 } from "lucide-react";
import { getSalesAction } from "@/actions/sales";
import type { Sale } from "@/types";

export default function SalesSummaryReport() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState<"month" | "quarter" | "year">("month");

  useEffect(() => {
    loadData();
  }, [period]);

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

  const totalSales = sales.length;
  const totalRevenue = sales.reduce((sum, sale) => sum + (sale.sale_value || 0) + (sale.insurance_value || 0), 0);
  const averageTicket = totalSales > 0 ? totalRevenue / totalSales : 0;
  const totalInsurance = sales.reduce((sum, sale) => sum + (sale.insurance_value || 0), 0);

  const salesByStatus = {
    orcamento: sales.filter(s => s.status === "ORCAMENTO").length,
    aprovado: sales.filter(s => s.status === "APROVADO").length,
    pendente: sales.filter(s => s.status === "PENDENTE_OPERACAO").length,
    emOperacao: sales.filter(s => s.status === "EM_OPERACAO").length,
    concluido: sales.filter(s => s.status === "CONCLUIDO").length,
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
          <h2 className="text-xl font-bold text-[#DADADA]">Resumo de Vendas</h2>
          <p className="text-sm text-[#A8B0AD]">Visão geral de todas as vendas</p>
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

      {/* METRICS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#2ECC71]/10 rounded-lg">
              <Package className="w-5 h-5 text-[#2ECC71]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Total de Vendas</p>
          </div>
          <p className="text-3xl font-black text-[#DADADA]">{totalSales}</p>
        </div>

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
              <BarChart3 className="w-5 h-5 text-[#F5A524]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Seguros</p>
          </div>
          <p className="text-3xl font-black text-[#DADADA]">{formatCurrency(totalInsurance)}</p>
        </div>
      </div>

      {/* SALES BY STATUS */}
      <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-6">
        <h3 className="text-base font-bold text-[#DADADA] mb-4">Vendas por Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: "Orçamentos", value: salesByStatus.orcamento, color: "#3FA7FF" },
            { label: "Aprovados", value: salesByStatus.aprovado, color: "#2ECC71" },
            { label: "Pendentes", value: salesByStatus.pendente, color: "#F5A524" },
            { label: "Em Operação", value: salesByStatus.emOperacao, color: "#F5A524" },
            { label: "Concluídos", value: salesByStatus.concluido, color: "#2ECC71" },
          ].map((status) => (
            <div key={status.label} className="text-center">
              <p className="text-xs text-[#A8B0AD] mb-2">{status.label}</p>
              <p className="text-2xl font-bold" style={{ color: status.color }}>
                {status.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
