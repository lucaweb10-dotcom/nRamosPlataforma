"use client";

import { useState, useEffect } from "react";
import { Calendar, Download, Loader2, TrendingUp, DollarSign, Package, CheckCircle } from "lucide-react";
import { getSalesAction } from "@/actions/sales";
import { getUserProfileAction } from "@/actions/getUserProfile";
import { exportToCSV, formatSaleForExport } from "@/lib/utils/exportToCSV";
import type { Sale } from "@/types";
import type { UserRole } from "@/lib/permissions/roleGuards";

export default function ReportsPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole>("VENDEDOR");
  const [periodFilter, setPeriodFilter] = useState<"today" | "week" | "month" | "year" | "custom">("month");
  const [filterDateFrom, setFilterDateFrom] = useState<string>("");
  const [filterDateTo, setFilterDateTo] = useState<string>("");

  useEffect(() => {
    loadUserProfile();
    loadSales();
  }, []);

  useEffect(() => {
    handlePeriodChange(periodFilter);
  }, [periodFilter]);

  const loadUserProfile = async () => {
    const { data } = await getUserProfileAction();
    if (data) {
      setUserRole(data.role);
    }
  };

  const loadSales = async () => {
    setIsLoading(true);
    const { data, error } = await getSalesAction();
    if (error) {
      setError(error);
    } else {
      setSales(data || []);
    }
    setIsLoading(false);
  };

  const handlePeriodChange = (period: "today" | "week" | "month" | "year" | "custom") => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    switch (period) {
      case "today":
        setFilterDateFrom(todayStr);
        setFilterDateTo(todayStr);
        break;
      case "week":
        const weekAgo = new Date(today);
        weekAgo.setDate(today.getDate() - 7);
        setFilterDateFrom(weekAgo.toISOString().split('T')[0]);
        setFilterDateTo(todayStr);
        break;
      case "month":
        const monthAgo = new Date(today);
        monthAgo.setMonth(today.getMonth() - 1);
        setFilterDateFrom(monthAgo.toISOString().split('T')[0]);
        setFilterDateTo(todayStr);
        break;
      case "year":
        const yearAgo = new Date(today);
        yearAgo.setFullYear(today.getFullYear() - 1);
        setFilterDateFrom(yearAgo.toISOString().split('T')[0]);
        setFilterDateTo(todayStr);
        break;
      case "custom":
        break;
    }
  };

  // Filter completed sales only
  const completedSales = sales.filter(sale => sale.status === "CONCLUIDO");

  // Apply date filter
  const filteredSales = completedSales.filter(sale => {
    if (filterDateFrom) {
      const saleDate = new Date(sale.created_at);
      const fromDate = new Date(filterDateFrom);
      fromDate.setHours(0, 0, 0, 0);
      if (saleDate < fromDate) return false;
    }
    
    if (filterDateTo) {
      const saleDate = new Date(sale.created_at);
      const toDate = new Date(filterDateTo);
      toDate.setHours(23, 59, 59, 999);
      if (saleDate > toDate) return false;
    }
    
    return true;
  });

  const totalValue = filteredSales.reduce((sum, sale) => sum + (sale.final_value || sale.sale_value || 0), 0);
  const averageValue = filteredSales.length > 0 ? totalValue / filteredSales.length : 0;

  const handleExport = () => {
    const formattedData = filteredSales.map(formatSaleForExport);
    exportToCSV(formattedData, `relatorio_vendas_${new Date().toISOString().split('T')[0]}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#FB3640] animate-spin" />
          <p className="text-sm text-[#A8B0AD]">Carregando relatórios...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#DADADA]">Relatórios de Vendas</h1>
          <p className="text-sm text-[#A8B0AD] mt-1">Vendas finalizadas e concluídas</p>
        </div>
        <div className="bg-[#FB3640]/10 border border-[#FB3640] rounded-lg p-4">
          <p className="text-sm text-[#FB3640]">Erro ao carregar relatórios: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#DADADA]">Relatórios de Vendas</h1>
          <p className="text-sm text-[#A8B0AD] mt-1">
            Vendas finalizadas e concluídas
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={filteredSales.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-[#2ECC71] text-white rounded-lg font-medium hover:bg-[#2ECC71]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-5 h-5" />
          Exportar CSV
        </button>
      </div>

      {/* PERIOD FILTERS */}
      <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-4">
        <label className="block text-xs font-medium text-[#A8B0AD] mb-3">
          Período
        </label>
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setPeriodFilter("today")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              periodFilter === "today"
                ? "bg-[#FB3640] text-white"
                : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
            }`}
          >
            Hoje
          </button>
          <button
            onClick={() => setPeriodFilter("week")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              periodFilter === "week"
                ? "bg-[#FB3640] text-white"
                : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
            }`}
          >
            Última Semana
          </button>
          <button
            onClick={() => setPeriodFilter("month")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              periodFilter === "month"
                ? "bg-[#FB3640] text-white"
                : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
            }`}
          >
            Último Mês
          </button>
          <button
            onClick={() => setPeriodFilter("year")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              periodFilter === "year"
                ? "bg-[#FB3640] text-white"
                : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
            }`}
          >
            Último Ano
          </button>
          <button
            onClick={() => setPeriodFilter("custom")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              periodFilter === "custom"
                ? "bg-[#FB3640] text-white"
                : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
            }`}
          >
            Personalizado
          </button>
        </div>

        {periodFilter === "custom" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#A8B0AD] mb-1">
                Data Inicial
              </label>
              <input
                type="date"
                value={filterDateFrom}
                onChange={(e) => setFilterDateFrom(e.target.value)}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#A8B0AD] mb-1">
                Data Final
              </label>
              <input
                type="date"
                value={filterDateTo}
                onChange={(e) => setFilterDateTo(e.target.value)}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
              />
            </div>
          </div>
        )}
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-5 h-5 text-[#2ECC71]" />
            <p className="text-xs font-medium text-[#A8B0AD]">Vendas Concluídas</p>
          </div>
          <p className="text-2xl font-bold text-[#DADADA]">{filteredSales.length}</p>
        </div>

        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-5 h-5 text-[#2ECC71]" />
            <p className="text-xs font-medium text-[#A8B0AD]">Valor Total</p>
          </div>
          <p className="text-2xl font-bold text-[#2ECC71]">
            {totalValue.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </p>
        </div>

        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-[#3FA7FF]" />
            <p className="text-xs font-medium text-[#A8B0AD]">Ticket Médio</p>
          </div>
          <p className="text-2xl font-bold text-[#3FA7FF]">
            {averageValue.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </p>
        </div>
      </div>

      {/* SALES LIST */}
      <div className="space-y-3">
        {filteredSales.length === 0 ? (
          <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-12">
            <div className="flex flex-col items-center gap-2">
              <Package className="w-12 h-12 text-[#A8B0AD] opacity-50" />
              <p className="text-sm text-[#A8B0AD]">Nenhuma venda concluída no período</p>
            </div>
          </div>
        ) : (
          filteredSales.map((sale) => {
            const profile = Array.isArray(sale.profiles) ? sale.profiles[0] : sale.profiles;
            return (
              <div
                key={sale.id}
                className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-[#A8B0AD]">
                        {new Date(sale.created_at).toLocaleDateString("pt-BR")}
                      </span>
                      <span className="text-sm font-semibold text-[#DADADA]">
                        {sale.client_name || sale.title}
                      </span>
                    </div>
                    <div className="text-xs text-[#A8B0AD]">
                      {sale.origin_city}/{sale.origin_state} → {sale.destination_city}/{sale.destination_state}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#A8B0AD]">
                      <span>{sale.move_type}</span>
                      {profile && <span>• Vendedor: {profile.full_name}</span>}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <div className="text-sm font-bold text-[#2ECC71]">
                      {(sale.final_value || sale.sale_value || 0).toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </div>
                    <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium bg-[#2ECC71]/10 text-[#2ECC71] border border-[#2ECC71]/30">
                      Concluída
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
