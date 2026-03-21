"use client";

import { useState } from "react";
import { MapPin, Calendar, DollarSign, User, Package, ChevronDown, ChevronUp, XCircle, Download } from "lucide-react";
import type { Sale, SaleStatus, MoveType, PaymentStatus } from "@/types";
import CancelSaleModal from "../../sales/CancelSaleModal";
import { cancelSaleAction } from "@/actions/cancelSale";
import { exportToCSV, formatSaleForExport } from "@/lib/utils/exportToCSV";
import { useToast } from "@/components/providers/ToastProvider";

interface SalesTableProps {
  sales: Sale[];
  onEdit?: (sale: Sale) => void;
  onView?: (sale: Sale) => void;
  onRefresh?: () => void;
  userRole?: string;
}

export default function SalesTable({ sales, onEdit, onView, onRefresh, userRole = "VENDEDOR" }: SalesTableProps) {
  const [sortField, setSortField] = useState<keyof Sale>("created_at");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [filterStatus, setFilterStatus] = useState<SaleStatus | "ALL">("ALL");
  const [filterType, setFilterType] = useState<MoveType | "ALL">("ALL");
  const [filterSeller, setFilterSeller] = useState<string>("ALL");
  const [filterCity, setFilterCity] = useState<string>("ALL");
  const [filterDateFrom, setFilterDateFrom] = useState<string>("");
  const [filterDateTo, setFilterDateTo] = useState<string>("");
  const [quickPeriod, setQuickPeriod] = useState<"today" | "week" | "month" | "year" | "custom">("custom");
  const [quickStatus, setQuickStatus] = useState<"all" | "open" | "completed" | "canceled">("all");
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [saleToCancel, setSaleToCancel] = useState<Sale | null>(null);
  const [isCanceling, setIsCanceling] = useState(false);
  const toast = useToast();

  const canCancelSales = ["ADMIN", "ADMINISTRATIVO"].includes(userRole);

  // Quick period filter handler
  const handleQuickPeriod = (period: "today" | "week" | "month" | "year" | "custom") => {
    setQuickPeriod(period);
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
        // Keep current dates
        break;
    }
  };

  // Quick status filter handler
  const handleQuickStatus = (status: "all" | "open" | "completed" | "canceled") => {
    setQuickStatus(status);
    switch (status) {
      case "open":
        // Em Aberto = Orçamento, Pendente e Em Operação
        setFilterStatus("ALL");
        break;
      case "completed":
        setFilterStatus("CONCLUIDO");
        break;
      case "canceled":
        setFilterStatus("CANCELADO");
        break;
      case "all":
      default:
        setFilterStatus("ALL");
        break;
    }
  };

  // Extract unique sellers and cities for filters
  const uniqueSellers = Array.from(
    new Set(
      sales
        .map((s) => {
          const profile = Array.isArray(s.profiles) ? s.profiles[0] : s.profiles;
          return profile?.full_name;
        })
        .filter(Boolean)
    )
  ).sort();

  const uniqueCities = Array.from(
    new Set(
      sales
        .map((s) => s.origin_city)
        .filter(Boolean)
    )
  ).sort();

  const getStatusColor = (status: SaleStatus) => {
    switch (status) {
      case "ORCAMENTO":
        return "bg-[#3FA7FF]/10 text-[#3FA7FF]";
      case "PENDENTE_OPERACAO":
        return "bg-[#F5A524]/10 text-[#F5A524]";
      case "EM_OPERACAO":
        return "bg-[#2ECC71]/10 text-[#2ECC71]";
      case "CONCLUIDO":
        return "bg-[#2ECC71]/20 text-[#2ECC71]";
      case "CANCELADO":
        return "bg-[#FB3640]/10 text-[#FB3640]";
      default:
        return "bg-[#A8B0AD]/10 text-[#A8B0AD]";
    }
  };

  const getStatusLabel = (status: SaleStatus) => {
    const labels = {
      ORCAMENTO: "Orçamento",
      PENDENTE_OPERACAO: "Pendente",
      EM_OPERACAO: "Em Operação",
      CONCLUIDO: "Concluído",
      CANCELADO: "Cancelado",
    };
    return labels[status] || status;
  };

  const getPaymentStatusColor = (status?: PaymentStatus) => {
    switch (status) {
      case "PAGO":
        return "text-[#2ECC71]";
      case "PARCIAL":
        return "text-[#F5A524]";
      case "ATRASADO":
        return "text-[#FB3640]";
      default:
        return "text-[#A8B0AD]";
    }
  };

  const handleSort = (field: keyof Sale) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const filteredAndSortedSales = sales
    .filter((sale) => {
      // Quick status filter for "Em Aberto"
      if (quickStatus === "open") {
        if (!["ORCAMENTO", "PENDENTE_OPERACAO", "EM_OPERACAO"].includes(sale.status)) return false;
      }
      
      // Status filter
      if (filterStatus !== "ALL" && sale.status !== filterStatus) return false;
      
      // Type filter
      if (filterType !== "ALL" && sale.move_type !== filterType) return false;
      
      // Seller filter
      if (filterSeller !== "ALL") {
        const profile = Array.isArray(sale.profiles) ? sale.profiles[0] : sale.profiles;
        if (profile?.full_name !== filterSeller) return false;
      }
      
      // City filter
      if (filterCity !== "ALL" && sale.origin_city !== filterCity) return false;
      
      // Date range filter
      if (filterDateFrom) {
        const saleDate = new Date(sale.created_at);
        const fromDate = new Date(filterDateFrom);
        fromDate.setHours(0, 0, 0, 0); // Start of day
        if (saleDate < fromDate) return false;
      }
      
      if (filterDateTo) {
        const saleDate = new Date(sale.created_at);
        const toDate = new Date(filterDateTo);
        toDate.setHours(23, 59, 59, 999); // End of day
        if (saleDate > toDate) return false;
      }
      
      return true;
    })
    .sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      
      if (aValue === undefined || aValue === null) return 1;
      if (bValue === undefined || bValue === null) return -1;
      
      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortDirection === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      
      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
      }
      
      return 0;
    });

  const SortIcon = ({ field }: { field: keyof Sale }) => {
    if (sortField !== field) return null;
    return sortDirection === "asc" ? (
      <ChevronUp className="w-4 h-4" />
    ) : (
      <ChevronDown className="w-4 h-4" />
    );
  };

  return (
    <div className="space-y-4">
      {/* FILTROS RÁPIDOS */}
      <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-4">
        <div className="flex flex-col gap-4">
          {/* Filtros de Período */}
          <div>
            <label className="block text-xs font-medium text-[#A8B0AD] mb-2">
              Período
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleQuickPeriod("today")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  quickPeriod === "today"
                    ? "bg-[#FB3640] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
                }`}
              >
                Hoje
              </button>
              <button
                onClick={() => handleQuickPeriod("week")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  quickPeriod === "week"
                    ? "bg-[#FB3640] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
                }`}
              >
                Última Semana
              </button>
              <button
                onClick={() => handleQuickPeriod("month")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  quickPeriod === "month"
                    ? "bg-[#FB3640] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
                }`}
              >
                Último Mês
              </button>
              <button
                onClick={() => handleQuickPeriod("year")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  quickPeriod === "year"
                    ? "bg-[#FB3640] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
                }`}
              >
                Último Ano
              </button>
              <button
                onClick={() => handleQuickPeriod("custom")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  quickPeriod === "custom"
                    ? "bg-[#FB3640] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
                }`}
              >
                Personalizado
              </button>
            </div>
          </div>

          {/* Filtros de Status */}
          <div>
            <label className="block text-xs font-medium text-[#A8B0AD] mb-2">
              Situação
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleQuickStatus("all")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  quickStatus === "all"
                    ? "bg-[#3FA7FF] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
                }`}
              >
                Todas
              </button>
              <button
                onClick={() => handleQuickStatus("open")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  quickStatus === "open"
                    ? "bg-[#F5A524] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
                }`}
              >
                Em Aberto
              </button>
              <button
                onClick={() => handleQuickStatus("completed")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  quickStatus === "completed"
                    ? "bg-[#2ECC71] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
                }`}
              >
                Finalizadas
              </button>
              <button
                onClick={() => handleQuickStatus("canceled")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  quickStatus === "canceled"
                    ? "bg-[#FB3640] text-white"
                    : "bg-[#071A13] text-[#A8B0AD] hover:bg-[#19352D] hover:text-[#DADADA]"
                }`}
              >
                Canceladas
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FILTROS AVANÇADOS */}
      <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-[#A8B0AD] mb-1">
              Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as SaleStatus | "ALL")}
              className="w-full px-3 py-1.5 bg-[#071A13] border border-[#19352D] rounded-lg text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
            >
              <option value="ALL">Todos os status</option>
              <option value="ORCAMENTO">Orçamento</option>
              <option value="PENDENTE_OPERACAO">Pendente</option>
              <option value="EM_OPERACAO">Em Operação</option>
              <option value="CONCLUIDO">Concluído</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A8B0AD] mb-1">
              Tipo
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as MoveType | "ALL")}
              className="w-full px-3 py-1.5 bg-[#071A13] border border-[#19352D] rounded-lg text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
            >
              <option value="ALL">Todos os tipos</option>
              <option value="RESIDENCIAL">Residencial</option>
              <option value="COMERCIAL">Comercial</option>
              <option value="INTERESTADUAL">Interestadual</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A8B0AD] mb-1">
              Vendedor
            </label>
            <select
              value={filterSeller}
              onChange={(e) => setFilterSeller(e.target.value)}
              className="w-full px-3 py-1.5 bg-[#071A13] border border-[#19352D] rounded-lg text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
            >
              <option value="ALL">Todos os vendedores</option>
              {uniqueSellers.map((seller) => (
                <option key={seller} value={seller}>
                  {seller}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A8B0AD] mb-1">
              Cidade Origem
            </label>
            <select
              value={filterCity}
              onChange={(e) => setFilterCity(e.target.value)}
              className="w-full px-3 py-1.5 bg-[#071A13] border border-[#19352D] rounded-lg text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
            >
              <option value="ALL">Todas as cidades</option>
              {uniqueCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#A8B0AD] mb-1">
              Data Inicial
            </label>
            <input
              type="date"
              value={filterDateFrom}
              onChange={(e) => setFilterDateFrom(e.target.value)}
              className="w-full px-3 py-1.5 bg-[#071A13] border border-[#19352D] rounded-lg text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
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
              className="w-full px-3 py-1.5 bg-[#071A13] border border-[#19352D] rounded-lg text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={() => {
                setFilterStatus("ALL");
                setFilterType("ALL");
                setFilterSeller("ALL");
                setFilterCity("ALL");
                setFilterDateFrom("");
                setFilterDateTo("");
              }}
              className="flex-1 px-3 py-1.5 border border-[#19352D] text-[#A8B0AD] rounded-lg text-sm font-medium hover:border-[#FB3640] hover:text-[#FB3640] transition-colors"
            >
              Limpar Filtros
            </button>
            <button
              onClick={() => {
                try {
                  const dataToExport = filteredAndSortedSales.map(formatSaleForExport);
                  const filename = `vendas_${new Date().toISOString().split('T')[0]}`;
                  exportToCSV(dataToExport, filename);
                  toast.success("Relatório exportado", `${filteredAndSortedSales.length} vendas exportadas com sucesso`);
                } catch (error: any) {
                  toast.error("Erro ao exportar", error.message);
                }
              }}
              className="px-3 py-1.5 bg-[#2ECC71] text-white rounded-lg text-sm font-medium hover:bg-[#2ECC71]/90 transition-colors flex items-center gap-2"
              title="Exportar para CSV"
            >
              <Download className="w-4 h-4" />
              Exportar
            </button>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[#19352D] flex items-center justify-between">
          <p className="text-sm text-[#A8B0AD]">
            <span className="font-semibold text-[#DADADA]">{filteredAndSortedSales.length}</span>{" "}
            {filteredAndSortedSales.length === 1 ? "venda encontrada" : "vendas encontradas"}
          </p>
          <p className="text-xs text-[#A8B0AD]">
            Total: <span className="font-semibold text-[#DADADA]">{sales.length}</span> vendas
          </p>
        </div>
      </div>

      {/* CARDS COMPACTOS */}
      <div className="space-y-3">
        {filteredAndSortedSales.length === 0 ? (
          <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-12">
            <div className="flex flex-col items-center gap-2">
              <Package className="w-12 h-12 text-[#A8B0AD] opacity-50" />
              <p className="text-sm text-[#A8B0AD]">Nenhuma venda encontrada</p>
            </div>
          </div>
        ) : (
          filteredAndSortedSales.map((sale) => {
            const profile = Array.isArray(sale.profiles) ? sale.profiles[0] : sale.profiles;
            return (
              <div
                key={sale.id}
                className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-4 hover:border-[#FB3640]/30 transition-colors cursor-pointer"
                onClick={() => onView?.(sale)}
              >
                <div className="flex items-start justify-between gap-4">
                  {/* COLUNA ESQUERDA - INFO PRINCIPAL */}
                  <div className="flex-1 min-w-0 space-y-2">
                    {/* LINHA 1: Data + Cliente */}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs text-[#A8B0AD]">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(sale.created_at).toLocaleDateString("pt-BR", { day: '2-digit', month: '2-digit' })}
                      </div>
                      <div className="flex items-center gap-1.5 flex-1 min-w-0">
                        <User className="w-3.5 h-3.5 text-[#A8B0AD] flex-shrink-0" />
                        <span className="text-sm font-semibold text-[#DADADA] truncate">
                          {sale.client_name || sale.title}
                        </span>
                      </div>
                    </div>

                    {/* LINHA 2: Rota */}
                    <div className="flex items-center gap-1.5 text-xs">
                      <MapPin className="w-3.5 h-3.5 text-[#A8B0AD] flex-shrink-0" />
                      <span className="text-[#DADADA] truncate">
                        {sale.origin_city || "N/A"}/{sale.origin_state || ""} → {sale.destination_city || "N/A"}/{sale.destination_state || ""}
                      </span>
                    </div>

                    {/* LINHA 3: Tipo + Telefone */}
                    <div className="flex items-center gap-3 text-xs text-[#A8B0AD]">
                      <span>{sale.move_type || "N/A"}</span>
                      {sale.client_phone && (
                        <span>• {sale.client_phone}</span>
                      )}
                    </div>
                  </div>

                  {/* COLUNA DIREITA - VALOR + STATUS + AÇÕES */}
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    {/* Valor */}
                    <div className="flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-[#2ECC71]" />
                      <span className="text-sm font-bold text-[#DADADA]">
                        {(sale.final_value || sale.sale_value || 0).toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })}
                      </span>
                    </div>

                    {/* Status + Pagamento */}
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold ${getPaymentStatusColor(sale.payment_status)}`}>
                        {sale.payment_status === "PAGO" ? "✓" : sale.payment_status === "ATRASADO" ? "!" : "○"}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(
                          sale.status
                        )}`}
                      >
                        {getStatusLabel(sale.status)}
                      </span>
                    </div>

                    {/* Ações */}
                    <div className="flex items-center gap-2">
                      {sale.status !== "CANCELADO" ? (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdit?.(sale);
                            }}
                            className="text-xs text-[#FB3640] hover:text-[#FB3640]/80 font-medium transition-colors"
                          >
                            Editar
                          </button>
                          {canCancelSales && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSaleToCancel(sale);
                                setCancelModalOpen(true);
                              }}
                              className="p-1 hover:bg-[#19352D] rounded transition-colors"
                              title="Cancelar venda"
                            >
                              <XCircle className="w-3.5 h-3.5 text-[#A8B0AD] hover:text-[#FB3640]" />
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-[#A8B0AD] italic">Cancelada</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* RESUMO */}
      {filteredAndSortedSales.length > 0 && (
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-xs text-[#A8B0AD] mb-1">Total em Vendas</p>
              <p className="text-lg font-bold text-[#2ECC71]">
                {filteredAndSortedSales
                  .reduce((sum, sale) => sum + (sale.final_value || sale.sale_value || 0), 0)
                  .toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-[#A8B0AD] mb-1">Ticket Médio</p>
              <p className="text-lg font-bold text-[#3FA7FF]">
                {(
                  filteredAndSortedSales.reduce(
                    (sum, sale) => sum + (sale.final_value || sale.sale_value || 0),
                    0
                  ) / filteredAndSortedSales.length
                ).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-[#A8B0AD] mb-1">Orçamentos</p>
              <p className="text-lg font-bold text-[#F5A524]">
                {filteredAndSortedSales.filter((s) => s.status === "ORCAMENTO").length}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-[#A8B0AD] mb-1">Concluídas</p>
              <p className="text-lg font-bold text-[#2ECC71]">
                {filteredAndSortedSales.filter((s) => s.status === "CONCLUIDO").length}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CANCELAMENTO */}
      <CancelSaleModal
        isOpen={cancelModalOpen}
        onClose={() => {
          setCancelModalOpen(false);
          setSaleToCancel(null);
        }}
        onConfirm={async (reason) => {
          if (!saleToCancel) return;
          
          setIsCanceling(true);
          const { error } = await cancelSaleAction(saleToCancel.id, reason);
          setIsCanceling(false);
          
          if (error) {
            alert("Erro ao cancelar venda: " + error);
          } else {
            setCancelModalOpen(false);
            setSaleToCancel(null);
            onRefresh?.();
          }
        }}
        saleTitle={saleToCancel?.title || saleToCancel?.client_name || "Venda"}
        isLoading={isCanceling}
      />
    </div>
  );
}
