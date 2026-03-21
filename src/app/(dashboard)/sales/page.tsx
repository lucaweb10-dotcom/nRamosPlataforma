"use client";

import { useState, useEffect } from "react";
import { Loader2, Calendar, ChevronLeft, ChevronRight, Filter } from "lucide-react";
import { getSalesAction, createSaleAction, updateSaleAction, deleteSaleAction } from "@/actions/sales";
import { getUserProfileAction } from "@/actions/getUserProfile";
import QuickSaleCard from "@/components/features/sales/QuickSaleCard";
import SaleTimelineCard from "@/components/features/sales/SaleTimelineCard";
import MonthlyMetricsCard from "@/components/features/sales/MonthlyMetricsCard";
import type { Sale } from "@/types";
import type { UserRole } from "@/lib/permissions/roleGuards";

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [sellers, setSellers] = useState<Array<{ id: string; full_name: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole>("VENDEDOR");
  const [userId, setUserId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7)
  );
  const [filterType, setFilterType] = useState<"day" | "week" | "month" | "custom">("day");
  const [customStartDate, setCustomStartDate] = useState<string>("");
  const [customEndDate, setCustomEndDate] = useState<string>("");

  useEffect(() => {
    loadUserProfile();
    loadSales();
    loadSellers();
  }, []);

  useEffect(() => {
    loadSales();
  }, [selectedDate]);

  const loadUserProfile = async () => {
    const { data } = await getUserProfileAction();
    if (data) {
      setUserRole(data.role);
      setUserId(data.id);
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

  const loadSellers = async () => {
    try {
      const response = await fetch("/api/users");
      if (response.ok) {
        const data = await response.json();
        setSellers(data.users || []);
      }
    } catch (err) {
      console.error("Error loading sellers:", err);
    }
  };

  const handleAddSale = async (saleData: Partial<Sale>) => {
    const { error } = await createSaleAction(saleData);
    if (error) {
      alert("Erro ao criar venda: " + error);
    } else {
      loadSales();
    }
  };

  const handleUpdateSale = async (id: string, saleData: Partial<Sale>) => {
    const { error } = await updateSaleAction(id, saleData);
    if (error) {
      alert("Erro ao atualizar venda: " + error);
    } else {
      loadSales();
    }
  };

  const handleDeleteSale = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta venda?")) return;
    
    const { error } = await deleteSaleAction(id);
    if (error) {
      alert("Erro ao excluir venda: " + error);
    } else {
      loadSales();
    }
  };

  const getFilteredSales = () => {
    return sales.filter((sale) => {
      const dateToUse = sale.sale_date || sale.created_at;
      if (!dateToUse) return false;
      const saleDateStr = dateToUse.split("T")[0];
      const saleDate = new Date(saleDateStr + "T00:00:00");
      const today = new Date().toISOString().split("T")[0];

      switch (filterType) {
        case "day":
          return saleDateStr === today;
        
        case "week": {
          const selectedDateObj = new Date(selectedDate + "T00:00:00");
          const weekStart = new Date(selectedDateObj);
          weekStart.setDate(selectedDateObj.getDate() - selectedDateObj.getDay());
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekStart.getDate() + 6);
          return saleDate >= weekStart && saleDate <= weekEnd;
        }
        
        case "month": {
          const saleMonth = saleDateStr.slice(0, 7);
          return saleMonth === selectedMonth;
        }
        
        case "custom": {
          if (!customStartDate || !customEndDate) return false;
          const startDate = new Date(customStartDate + "T00:00:00");
          const endDate = new Date(customEndDate + "T00:00:00");
          return saleDate >= startDate && saleDate <= endDate;
        }
        
        default:
          return saleDateStr === selectedDate;
      }
    });
  };

  const dailySales = getFilteredSales();

  const monthlySales = sales.filter((sale) => {
    const dateToUse = sale.sale_date || sale.created_at;
    if (!dateToUse) return false;
    const saleMonth = dateToUse.split("T")[0].slice(0, 7);
    return saleMonth === selectedMonth;
  });

  const monthlyTotal = monthlySales.reduce(
    (sum, sale) => sum + (sale.sale_value || 0),
    0
  );

  const changeDate = (days: number) => {
    const currentDate = new Date(selectedDate);
    currentDate.setDate(currentDate.getDate() + days);
    setSelectedDate(currentDate.toISOString().split("T")[0]);
  };

  const changeMonth = (months: number) => {
    const currentDate = new Date(selectedMonth + "-01T00:00:00");
    currentDate.setMonth(currentDate.getMonth() + months);
    setSelectedMonth(currentDate.toISOString().slice(0, 7));
  };

  const handleMonthSelect = (month: string) => {
    setSelectedMonth(month);
  };

  const formatDateHeader = (dateStr: string) => {
    const date = new Date(dateStr + "T00:00:00");
    const dayOfWeek = date.toLocaleDateString("pt-BR", { weekday: "long" });
    const formattedDate = date.toLocaleDateString("pt-BR");
    return `${formattedDate} - ${dayOfWeek.toUpperCase()}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#FB3640] animate-spin" />
          <p className="text-sm text-[#A8B0AD]">Carregando vendas...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#DADADA]">Vendas</h1>
          <p className="text-sm text-[#A8B0AD] mt-1">Registro moderno de vendas</p>
        </div>
        <div className="bg-[#FB3640]/10 border border-[#FB3640] rounded-lg p-4">
          <p className="text-sm text-[#FB3640]">Erro ao carregar vendas: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#DADADA]">Vendas</h1>
          <p className="text-xs text-[#A8B0AD] mt-0.5">
            Registro e controle de vendas
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* LEFT COLUMN - Quick Add & Daily Sales */}
        <div className="lg:col-span-2 space-y-4">
          {/* QUICK ADD CARD */}
          <QuickSaleCard
            sellers={sellers}
            onAddSale={handleAddSale}
            selectedDate={selectedDate}
            currentUserId={userId}
          />

          {/* FILTER SELECTOR */}
          <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-4">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="w-4 h-4 text-[#FB3640]" />
              <h3 className="text-sm font-bold text-[#DADADA]">Filtrar Vendas</h3>
            </div>
            <div className="grid grid-cols-4 gap-2 mb-3">
              <button
                onClick={() => setFilterType("day")}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  filterType === "day"
                    ? "bg-[#FB3640] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#FB3640]"
                }`}
              >
                Dia
              </button>
              <button
                onClick={() => setFilterType("week")}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  filterType === "week"
                    ? "bg-[#FB3640] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#FB3640]"
                }`}
              >
                Semana
              </button>
              <button
                onClick={() => {
                  setFilterType("month");
                  setSelectedMonth(new Date().toISOString().slice(0, 7));
                }}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  filterType === "month"
                    ? "bg-[#FB3640] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#FB3640]"
                }`}
              >
                Mês
              </button>
              <button
                onClick={() => setFilterType("custom")}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  filterType === "custom"
                    ? "bg-[#FB3640] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#FB3640]"
                }`}
              >
                Período
              </button>
            </div>

            {filterType === "custom" && (
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <label className="block text-xs text-[#A8B0AD] mb-1">Data Início</label>
                  <input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="w-full px-2 py-1.5 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-xs focus:outline-none focus:border-[#FB3640]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A8B0AD] mb-1">Data Fim</label>
                  <input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="w-full px-2 py-1.5 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-xs focus:outline-none focus:border-[#FB3640]"
                  />
                </div>
              </div>
            )}
          </div>


          {/* DAILY SALES TIMELINE */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#DADADA]">
                {filterType === "day" && "Vendas do Dia"}
                {filterType === "week" && "Vendas da Semana"}
                {filterType === "month" && "Vendas do Mês"}
                {filterType === "custom" && "Vendas do Período"}
              </h2>
              <span className="px-2.5 py-0.5 bg-[#FB3640]/20 border border-[#FB3640]/30 rounded-full text-xs font-bold text-[#FB3640]">
                {dailySales.length} {dailySales.length === 1 ? "venda" : "vendas"}
              </span>
            </div>

            {dailySales.length === 0 ? (
              <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-dashed border-[#19352D] p-8 text-center">
                <Calendar className="w-12 h-12 text-[#A8B0AD] opacity-20 mx-auto mb-3" />
                <p className="text-[#A8B0AD] text-base font-semibold">
                  {filterType === "day" && `Nenhuma venda registrada hoje`}
                  {filterType === "week" && "Nenhuma venda registrada nesta semana"}
                  {filterType === "month" && "Nenhuma venda registrada neste mês"}
                  {filterType === "custom" && "Nenhuma venda registrada neste período"}
                </p>
                <p className="text-[#A8B0AD] text-xs mt-1.5">
                  Clique no botão acima para adicionar a primeira venda
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {dailySales.map((sale) => (
                  <SaleTimelineCard
                    key={sale.id}
                    sale={sale}
                    onDelete={handleDeleteSale}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN - Monthly Metrics */}
        <div className="lg:col-span-1">
          <div className="sticky top-6">
            <MonthlyMetricsCard />
          </div>
        </div>
      </div>
    </div>
  );
}
