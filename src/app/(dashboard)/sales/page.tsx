"use client";

import { useState, useEffect } from "react";
import { Loader2, Calendar, ChevronLeft, ChevronRight, Filter, ChevronDown, Search, X } from "lucide-react";
import { getSalesAction, createSaleAction, updateSaleAction, deleteSaleAction } from "@/actions/sales";
import { getUserProfileAction } from "@/actions/getUserProfile";
import { useToast } from "@/components/providers/ToastProvider";
import QuickSaleCard from "@/components/features/sales/QuickSaleCard";
import SaleTimelineCard from "@/components/features/sales/SaleTimelineCard";
import MonthlyMetricsCard from "@/components/features/sales/MonthlyMetricsCard";
import type { Sale } from "@/types";
import type { UserRole } from "@/lib/permissions/roleGuards";

export default function SalesPage() {
  const toast = useToast();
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
  const [filterType, setFilterType] = useState<"day" | "yesterday" | "tomorrow" | "week" | "month" | "lastMonth" | "nextMonth" | "thisYear" | "lastYear" | "nextYear" | "custom" | "all">("day");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [customStartDate, setCustomStartDate] = useState<string>("");
  const [customEndDate, setCustomEndDate] = useState<string>("");
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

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
    
    // Executar transição automática de vendas aprovadas para EM_OPERACAO
    try {
      await fetch('/api/cron/auto-transition-sales', { method: 'POST' });
    } catch (error) {
      console.error('Erro ao executar auto-transição:', error);
    }
    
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
      const response = await fetch("/api/users?context=sales");
      if (response.ok) {
        const text = await response.text();
        if (text) {
          const data = JSON.parse(text);
          setSellers(data.users || []);
        } else {
          console.warn("Empty response from /api/users");
          setSellers([]);
        }
      } else {
        console.error("Failed to load sellers:", response.status);
        setSellers([]);
      }
    } catch (err) {
      console.error("Error loading sellers:", err);
      setSellers([]);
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

  const handleStatusChange = async (id: string, newStatus: string) => {
    const { error } = await updateSaleAction(id, { status: newStatus as any });
    if (error) {
      toast.error("Erro ao atualizar status", error);
    } else {
      toast.success("Status atualizado", "O status da venda foi alterado com sucesso");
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
    let filtered = sales;

    // Filter by search query (name or phone)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((sale) => {
        const clientName = sale.client_name?.toLowerCase() || "";
        const clientPhone = sale.client_phone?.toLowerCase() || "";
        return clientName.includes(query) || clientPhone.includes(query);
      });
    }

    // Filter by status
    if (filterStatus !== "all") {
      filtered = filtered.filter((sale) => sale.status === filterStatus);
    }

    // Filtro por data
    if (filterType === "all") {
      return filtered;
    }

    return filtered.filter((sale) => {
      const dateToUse = sale.sale_date || sale.created_at;
      if (!dateToUse) return false;
      const saleDateStr = dateToUse.split("T")[0];
      const saleDate = new Date(saleDateStr + "T00:00:00");
      
      // Usar timezone local ao invés de UTC
      const today = new Date();
      const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

      switch (filterType) {
        case "day":
          return saleDateStr === todayStr;
        
        case "yesterday": {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
          return saleDateStr === yesterdayStr;
        }
        
        case "tomorrow": {
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          const tomorrowStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
          return saleDateStr === tomorrowStr;
        }
        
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
        
        case "lastMonth": {
          const lastMonth = new Date();
          lastMonth.setMonth(lastMonth.getMonth() - 1);
          const lastMonthStr = lastMonth.toISOString().slice(0, 7);
          const saleMonth = saleDateStr.slice(0, 7);
          return saleMonth === lastMonthStr;
        }
        
        case "nextMonth": {
          const nextMonth = new Date();
          nextMonth.setMonth(nextMonth.getMonth() + 1);
          const nextMonthStr = nextMonth.toISOString().slice(0, 7);
          const saleMonth = saleDateStr.slice(0, 7);
          return saleMonth === nextMonthStr;
        }
        
        case "thisYear": {
          const thisYear = new Date().getFullYear().toString();
          const saleYear = saleDateStr.slice(0, 4);
          return saleYear === thisYear;
        }
        
        case "lastYear": {
          const lastYear = (new Date().getFullYear() - 1).toString();
          const saleYear = saleDateStr.slice(0, 4);
          return saleYear === lastYear;
        }
        
        case "nextYear": {
          const nextYear = (new Date().getFullYear() + 1).toString();
          const saleYear = saleDateStr.slice(0, 4);
          return saleYear === nextYear;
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
  const filteredTotal = dailySales.reduce((sum, sale) => {
    const saleValue = sale.sale_value || 0;
    const insuranceValue = sale.insurance_value || 0;
    return sum + saleValue + insuranceValue;
  }, 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const getFilterLabel = (type: typeof filterType) => {
    const labels = {
      all: "Todas",
      day: "Hoje",
      yesterday: "Ontem",
      tomorrow: "Amanhã",
      week: "Semana",
      month: "Este Mês",
      lastMonth: "Mês Anterior",
      nextMonth: "Próximo Mês",
      thisYear: "Este Ano",
      lastYear: "Último Ano",
      nextYear: "Próximo Ano",
      custom: "Período Personalizado"
    };
    return labels[type];
  };

  const monthlySales = sales.filter((sale) => {
    const dateToUse = sale.sale_date || sale.created_at;
    if (!dateToUse) return false;
    const saleMonth = dateToUse.split("T")[0].slice(0, 7);
    // Excluir orçamentos e cancelados - somar apenas vendas confirmadas
    return saleMonth === selectedMonth && sale.status !== "CANCELADO" && sale.status !== "ORCAMENTO";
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
            userRole={userRole}
          />

          {/* FILTER SELECTOR */}
          <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-4 space-y-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#FB3640]" />
              <h3 className="text-sm font-bold text-[#DADADA]">Filtros</h3>
            </div>

            {/* Busca por Nome ou Telefone */}
            <div>
              <h4 className="text-xs font-semibold text-[#A8B0AD] uppercase mb-2 flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" />
                Buscar
              </h4>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Nome do cliente ou telefone..."
                  className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-sm placeholder:text-[#A8B0AD]/50 focus:outline-none focus:border-[#FB3640] transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8B0AD] hover:text-[#FB3640] transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Filtro por Data */}
            <div>
              <h4 className="text-xs font-semibold text-[#A8B0AD] uppercase mb-2 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Período
              </h4>
              <div className="relative">
                <button
                  onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
                  className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-sm font-semibold hover:border-[#FB3640] transition-colors flex items-center justify-between"
                >
                  <span>{getFilterLabel(filterType)}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${isDateDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isDateDropdownOpen && (
                  <div className="absolute z-10 w-full mt-1 bg-[#0E1F18] border-2 border-[#19352D] rounded-lg shadow-2xl max-h-80 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-1 p-2">
                      <button
                        onClick={() => { setFilterType("all"); setIsDateDropdownOpen(false); }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          filterType === "all"
                            ? "bg-[#FB3640] text-white"
                            : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D]"
                        }`}
                      >
                        Todas
                      </button>
                      <button
                        onClick={() => { setFilterType("day"); setIsDateDropdownOpen(false); }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          filterType === "day"
                            ? "bg-[#FB3640] text-white"
                            : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D]"
                        }`}
                      >
                        Hoje
                      </button>
                      <button
                        onClick={() => { setFilterType("yesterday"); setIsDateDropdownOpen(false); }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          filterType === "yesterday"
                            ? "bg-[#FB3640] text-white"
                            : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D]"
                        }`}
                      >
                        Ontem
                      </button>
                      <button
                        onClick={() => { setFilterType("tomorrow"); setIsDateDropdownOpen(false); }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          filterType === "tomorrow"
                            ? "bg-[#FB3640] text-white"
                            : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D]"
                        }`}
                      >
                        Amanhã
                      </button>
                      <button
                        onClick={() => { setFilterType("week"); setIsDateDropdownOpen(false); }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          filterType === "week"
                            ? "bg-[#FB3640] text-white"
                            : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D]"
                        }`}
                      >
                        Semana
                      </button>
                      <button
                        onClick={() => {
                          setFilterType("month");
                          setSelectedMonth(new Date().toISOString().slice(0, 7));
                          setIsDateDropdownOpen(false);
                        }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          filterType === "month"
                            ? "bg-[#FB3640] text-white"
                            : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D]"
                        }`}
                      >
                        Este Mês
                      </button>
                      <button
                        onClick={() => { setFilterType("lastMonth"); setIsDateDropdownOpen(false); }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          filterType === "lastMonth"
                            ? "bg-[#FB3640] text-white"
                            : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D]"
                        }`}
                      >
                        Mês Anterior
                      </button>
                      <button
                        onClick={() => { setFilterType("nextMonth"); setIsDateDropdownOpen(false); }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          filterType === "nextMonth"
                            ? "bg-[#FB3640] text-white"
                            : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D]"
                        }`}
                      >
                        Próximo Mês
                      </button>
                      <button
                        onClick={() => { setFilterType("thisYear"); setIsDateDropdownOpen(false); }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          filterType === "thisYear"
                            ? "bg-[#FB3640] text-white"
                            : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D]"
                        }`}
                      >
                        Este Ano
                      </button>
                      <button
                        onClick={() => { setFilterType("lastYear"); setIsDateDropdownOpen(false); }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          filterType === "lastYear"
                            ? "bg-[#FB3640] text-white"
                            : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D]"
                        }`}
                      >
                        Último Ano
                      </button>
                      <button
                        onClick={() => { setFilterType("nextYear"); setIsDateDropdownOpen(false); }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          filterType === "nextYear"
                            ? "bg-[#FB3640] text-white"
                            : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D]"
                        }`}
                      >
                        Próximo Ano
                      </button>
                      <button
                        onClick={() => { setFilterType("custom"); setIsDateDropdownOpen(false); }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          filterType === "custom"
                            ? "bg-[#FB3640] text-white"
                            : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D]"
                        }`}
                      >
                        Período
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {filterType === "custom" && (
                <div className="grid grid-cols-2 gap-2 mt-2">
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

            {/* Filtro por Status */}
            <div className="border-t border-[#19352D] pt-4">
              <h4 className="text-xs font-semibold text-[#A8B0AD] uppercase mb-2 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5" />
                Status
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              <button
                onClick={() => setFilterStatus("all")}
                className={`px-2 sm:px-3 py-2 rounded-lg text-[10px] sm:text-xs font-semibold transition-colors text-center ${
                  filterStatus === "all"
                    ? "bg-[#FB3640] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#FB3640]"
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setFilterStatus("ORCAMENTO")}
                className={`px-2 sm:px-3 py-2 rounded-lg text-[10px] sm:text-xs font-semibold transition-colors text-center ${
                  filterStatus === "ORCAMENTO"
                    ? "bg-[#3FA7FF] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#3FA7FF]"
                }`}
              >
                Orçamento
              </button>
              <button
                onClick={() => setFilterStatus("APROVADO")}
                className={`px-2 sm:px-3 py-2 rounded-lg text-[10px] sm:text-xs font-semibold transition-colors text-center ${
                  filterStatus === "APROVADO"
                    ? "bg-[#2ECC71] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#2ECC71]"
                }`}
              >
                Aprovado
              </button>
              <button
                onClick={() => setFilterStatus("EM_OPERACAO")}
                className={`px-2 sm:px-3 py-2 rounded-lg text-[10px] sm:text-xs font-semibold transition-colors text-center leading-tight ${
                  filterStatus === "EM_OPERACAO"
                    ? "bg-[#F5A524] text-[#000F08]"
                    : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#F5A524]"
                }`}
              >
                Em Operação
              </button>
              <button
                onClick={() => setFilterStatus("CONCLUIDO")}
                className={`px-2 sm:px-3 py-2 rounded-lg text-[10px] sm:text-xs font-semibold transition-colors text-center ${
                  filterStatus === "CONCLUIDO"
                    ? "bg-[#2ECC71] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#2ECC71]"
                }`}
              >
                Concluído
              </button>
              <button
                onClick={() => setFilterStatus("CANCELADO")}
                className={`px-2 sm:px-3 py-2 rounded-lg text-[10px] sm:text-xs font-semibold transition-colors text-center ${
                  filterStatus === "CANCELADO"
                    ? "bg-[#FB3640] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#FB3640]"
                }`}
              >
                Cancelado
              </button>
              </div>
            </div>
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
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 bg-[#FB3640]/20 border border-[#FB3640]/30 rounded-full text-xs font-bold text-[#FB3640]">
                  {dailySales.length} {dailySales.length === 1 ? "venda" : "vendas"}
                </span>
                <span className="px-2.5 py-0.5 bg-[#2ECC71]/20 border border-[#2ECC71]/30 rounded-full text-xs font-bold text-[#2ECC71]">
                  {formatCurrency(filteredTotal)}
                </span>
              </div>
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
                    onStatusChange={handleStatusChange}
                    sellers={sellers}
                    userRole={userRole}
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
