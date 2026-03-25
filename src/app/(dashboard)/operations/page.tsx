"use client";

import { useState, useEffect } from "react";
import { Calendar, Truck, Loader2, MapPin, Clock, Filter, Package, CheckCircle, XCircle, AlertCircle, LayoutGrid, List, Search, X } from "lucide-react";
import { getSalesAction, updateSaleAction } from "@/actions/sales";
import { getUserProfileAction } from "@/actions/getUserProfile";
import OperationCard from "@/components/features/operations/OperationCard";
import OperationDetailsModal from "@/components/features/operations/OperationDetailsModal";
import { toast } from "sonner";
import type { Sale } from "@/types";
import type { UserRole } from "@/lib/permissions/roleGuards";

export default function OperationsPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<UserRole>("VENDEDOR");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterDate, setFilterDate] = useState<"today" | "next3days" | "nextweek" | "next30days" | "past" | "custom" | "all">("today");
  const [customStartDate, setCustomStartDate] = useState<string>("");
  const [customEndDate, setCustomEndDate] = useState<string>("");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [selectedOperation, setSelectedOperation] = useState<Sale | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    
    // Executar transição automática de vendas aprovadas para EM_OPERACAO
    try {
      await fetch('/api/cron/auto-transition-sales', { method: 'POST' });
    } catch (error) {
      console.error('Erro ao executar auto-transição:', error);
    }
    
    const [salesResult, profileResult] = await Promise.all([
      getSalesAction(),
      getUserProfileAction(),
    ]);

    if (!salesResult.error) {
      setSales(salesResult.data || []);
    }

    if (!profileResult.error && profileResult.data) {
      setUserRole(profileResult.data.role);
    }

    setIsLoading(false);
  };

  const handleStatusChange = async (operationId: string, newStatus: string) => {
    const result = await updateSaleAction(operationId, { status: newStatus as any });
    
    if (result.error) {
      toast.error("Erro ao atualizar status", {
        description: result.error,
      });
      return;
    }

    toast.success("Status atualizado com sucesso!");
    
    // Update local state
    setSales(sales.map(sale => 
      sale.id === operationId ? { ...sale, status: newStatus as any } : sale
    ));
    
    // Update selected operation if it's the one being changed
    if (selectedOperation?.id === operationId) {
      setSelectedOperation({ ...selectedOperation, status: newStatus as any });
    }
  };

  const getFilteredOperations = () => {
    // Excluir vendas com status ORCAMENTO da tela de operações
    let filtered = sales.filter((sale) => sale.status !== "ORCAMENTO");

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

    // Filter by date
    if (filterDate !== "all") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      filtered = filtered.filter((sale) => {
        const moveDate = sale.move_date;
        if (!moveDate) return false;
        
        const saleDateStr = moveDate.split("T")[0];
        const saleDate = new Date(saleDateStr + "T00:00:00");
        saleDate.setHours(0, 0, 0, 0);
        
        switch (filterDate) {
          case "today":
            return saleDate.getTime() === today.getTime();
          
          case "next3days": {
            const threeDaysFromNow = new Date(today);
            threeDaysFromNow.setDate(today.getDate() + 3);
            return saleDate >= today && saleDate <= threeDaysFromNow;
          }
          
          case "nextweek": {
            const oneWeekFromNow = new Date(today);
            oneWeekFromNow.setDate(today.getDate() + 7);
            return saleDate >= today && saleDate <= oneWeekFromNow;
          }
          
          case "next30days": {
            const thirtyDaysFromNow = new Date(today);
            thirtyDaysFromNow.setDate(today.getDate() + 30);
            return saleDate >= today && saleDate <= thirtyDaysFromNow;
          }
          
          case "custom": {
            if (!customStartDate || !customEndDate) return true;
            const startDate = new Date(customStartDate + "T00:00:00");
            const endDate = new Date(customEndDate + "T00:00:00");
            startDate.setHours(0, 0, 0, 0);
            endDate.setHours(0, 0, 0, 0);
            return saleDate >= startDate && saleDate <= endDate;
          }
          
          case "past":
            return saleDate < today;
          
          default:
            return true;
        }
      });
    }

    return filtered.sort((a, b) => {
      const dateA = new Date(a.move_date || a.created_at);
      const dateB = new Date(b.move_date || b.created_at);
      return dateB.getTime() - dateA.getTime();
    });
  };

  const filteredOperations = getFilteredOperations();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ORCAMENTO":
        return "bg-[#3FA7FF]/10 text-[#3FA7FF] border-[#3FA7FF]/20";
      case "APROVADO":
        return "bg-[#2ECC71]/10 text-[#2ECC71] border-[#2ECC71]/20";
      case "EM_OPERACAO":
        return "bg-[#F5A524]/10 text-[#F5A524] border-[#F5A524]/20";
      case "CONCLUIDO":
        return "bg-[#2ECC71]/10 text-[#2ECC71] border-[#2ECC71]/20";
      case "CANCELADO":
        return "bg-[#FB3640]/10 text-[#FB3640] border-[#FB3640]/20";
      default:
        return "bg-[#A8B0AD]/10 text-[#A8B0AD] border-[#A8B0AD]/20";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "ORCAMENTO":
        return "Orçamento";
      case "APROVADO":
        return "Aprovado";
      case "EM_OPERACAO":
        return "Em Operação";
      case "CONCLUIDO":
        return "Concluído";
      case "CANCELADO":
        return "Cancelado";
      default:
        return status;
    }
  };

  const canManageOperations = userRole === "ADMIN" || userRole === "ADMINISTRATIVO" || userRole === "VENDEDOR";

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#FB3640] animate-spin" />
          <p className="text-sm text-[#A8B0AD]">Carregando operações...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#DADADA] flex items-center gap-3">
            <Truck className="w-7 h-7 text-[#FB3640]" />
            Gestão Operacional
          </h1>
          <p className="text-sm text-[#A8B0AD] mt-1">
            Acompanhe e gerencie as operações de mudança e logística
          </p>
        </div>
      </div>

      {/* RESUMO */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#2ECC71]/10 rounded-lg">
              <CheckCircle className="w-5 h-5 text-[#2ECC71]" />
            </div>
            <p className="text-sm font-medium text-[#A8B0AD]">Aprovadas</p>
          </div>
          <p className="text-2xl font-bold text-[#DADADA]">
            {sales.filter((s) => s.status === "APROVADO").length}
          </p>
        </div>

        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#3FA7FF]/10 rounded-lg">
              <Truck className="w-5 h-5 text-[#3FA7FF]" />
            </div>
            <p className="text-sm font-medium text-[#A8B0AD]">Em Operação</p>
          </div>
          <p className="text-2xl font-bold text-[#DADADA]">
            {sales.filter((s) => s.status === "EM_OPERACAO").length}
          </p>
        </div>

        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#2ECC71]/10 rounded-lg">
              <Calendar className="w-5 h-5 text-[#2ECC71]" />
            </div>
            <p className="text-sm font-medium text-[#A8B0AD]">Concluídas</p>
          </div>
          <p className="text-2xl font-bold text-[#DADADA]">
            {sales.filter((s) => s.status === "CONCLUIDO").length}
          </p>
        </div>

        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#FB3640]/10 rounded-lg">
              <MapPin className="w-5 h-5 text-[#FB3640]" />
            </div>
            <p className="text-sm font-medium text-[#A8B0AD]">Total</p>
          </div>
          <p className="text-2xl font-bold text-[#DADADA]">
            {sales.filter((s) => s.status !== "ORCAMENTO").length}
          </p>
        </div>
      </div>

      {/* FILTROS */}
      <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-4 space-y-4">
        {/* Busca por Nome ou Telefone */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Search className="w-4 h-4 text-[#F5A524]" />
            <h3 className="text-sm font-bold text-[#DADADA]">Buscar Operação</h3>
          </div>
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nome do cliente ou telefone..."
              className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-sm placeholder:text-[#A8B0AD]/50 focus:outline-none focus:border-[#F5A524] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8B0AD] hover:text-[#F5A524] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Filtro por Data */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-4 h-4 text-[#F5A524]" />
            <h3 className="text-sm font-bold text-[#DADADA]">Filtrar por Data de Previsão</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <button
              onClick={() => setFilterDate("all")}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                filterDate === "all"
                  ? "bg-[#F5A524] text-[#000F08]"
                  : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#F5A524]"
              }`}
            >
              Todas
            </button>
            <button
              onClick={() => setFilterDate("today")}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                filterDate === "today"
                  ? "bg-[#F5A524] text-[#000F08]"
                  : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#F5A524]"
              }`}
            >
              Hoje
            </button>
            <button
              onClick={() => setFilterDate("next3days")}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                filterDate === "next3days"
                  ? "bg-[#F5A524] text-[#000F08]"
                  : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#F5A524]"
              }`}
            >
              Próximos 3 Dias
            </button>
            <button
              onClick={() => setFilterDate("nextweek")}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                filterDate === "nextweek"
                  ? "bg-[#F5A524] text-[#000F08]"
                  : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#F5A524]"
              }`}
            >
              Próxima Semana
            </button>
            <button
              onClick={() => setFilterDate("next30days")}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                filterDate === "next30days"
                  ? "bg-[#F5A524] text-[#000F08]"
                  : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#F5A524]"
              }`}
            >
              Próximos 30 Dias
            </button>
            <button
              onClick={() => setFilterDate("past")}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                filterDate === "past"
                  ? "bg-[#A8B0AD] text-[#000F08]"
                  : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#A8B0AD]"
              }`}
            >
              Anteriores
            </button>
            <button
              onClick={() => setFilterDate("custom")}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                filterDate === "custom"
                  ? "bg-[#3FA7FF] text-white"
                  : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#3FA7FF]"
              }`}
            >
              Personalizado
            </button>
          </div>
          
          {/* Custom Date Range */}
          {filterDate === "custom" && (
            <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-[#19352D]">
              <div>
                <label className="block text-xs text-[#A8B0AD] mb-1">Data Início</label>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="w-full px-2 py-1.5 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-xs focus:outline-none focus:border-[#F5A524]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A8B0AD] mb-1">Data Fim</label>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="w-full px-2 py-1.5 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-xs focus:outline-none focus:border-[#F5A524]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Filtro por Status */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-4 h-4 text-[#F5A524]" />
            <h3 className="text-sm font-bold text-[#DADADA]">Filtrar por Status</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          <button
            onClick={() => setFilterStatus("all")}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
              filterStatus === "all"
                ? "bg-[#FB3640] text-white"
                : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#FB3640]"
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setFilterStatus("APROVADO")}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
              filterStatus === "APROVADO"
                ? "bg-[#2ECC71] text-white"
                : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#2ECC71]"
            }`}
          >
            Aprovadas
          </button>
          <button
            onClick={() => setFilterStatus("EM_OPERACAO")}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
              filterStatus === "EM_OPERACAO"
                ? "bg-[#F5A524] text-[#000F08]"
                : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#F5A524]"
            }`}
          >
            Em Operação
          </button>
          <button
            onClick={() => setFilterStatus("CONCLUIDO")}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
              filterStatus === "CONCLUIDO"
                ? "bg-[#2ECC71] text-white"
                : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#2ECC71]"
            }`}
          >
            Concluídas
          </button>
          <button
            onClick={() => setFilterStatus("CANCELADO")}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
              filterStatus === "CANCELADO"
                ? "bg-[#FB3640] text-white"
                : "bg-[#071A13] text-[#A8B0AD] border border-[#19352D] hover:border-[#FB3640]"
            }`}
          >
            Canceladas
          </button>
        </div>
        </div>
      </div>

      {/* LISTA DE OPERAÇÕES */}
      {viewMode === "cards" ? (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#DADADA]">Operações</h2>
            <span className="px-2.5 py-0.5 bg-[#FB3640]/20 border border-[#FB3640]/30 rounded-full text-xs font-bold text-[#FB3640]">
              {filteredOperations.length} {filteredOperations.length === 1 ? "operação" : "operações"}
            </span>
          </div>
          {filteredOperations.length === 0 ? (
            <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-dashed border-[#19352D] p-12 text-center">
              <Truck className="w-12 h-12 text-[#A8B0AD] opacity-20 mx-auto mb-3" />
              <p className="text-[#A8B0AD] text-base font-semibold">Nenhuma operação encontrada</p>
              <p className="text-[#A8B0AD] text-xs mt-1.5">
                Ajuste os filtros ou aguarde novas operações
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredOperations.map((operation) => (
                <OperationCard
                  key={operation.id}
                  operation={operation}
                  canManage={canManageOperations}
                  onStatusChange={handleStatusChange}
                  onClick={() => setSelectedOperation(operation)}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#071A13] border-b border-[#19352D]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase">
                    Venda
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase">
                    Cliente
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase">
                    Rota
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-[#A8B0AD] uppercase">
                    Status
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-[#A8B0AD] uppercase">
                    Data
                  </th>
                  {canManageOperations && (
                    <th className="px-4 py-3 text-right text-xs font-semibold text-[#A8B0AD] uppercase">
                      Ações
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19352D]">
                {filteredOperations.length === 0 ? (
                  <tr>
                    <td colSpan={canManageOperations ? 6 : 5} className="px-4 py-12 text-center">
                      <Truck className="w-12 h-12 text-[#A8B0AD] opacity-50 mx-auto mb-3" />
                      <p className="text-sm text-[#A8B0AD]">Nenhuma operação encontrada</p>
                    </td>
                  </tr>
                ) : (
                  filteredOperations.map((sale) => (
                    <tr key={sale.id} className="hover:bg-[#071A13] transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-[#DADADA]">{sale.title}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-[#DADADA]">{sale.client_name}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-xs text-[#A8B0AD]">
                          <p className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {sale.origin_address || "N/A"}
                          </p>
                          <p className="flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3" />
                            {sale.destination_address || "N/A"}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-center">
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium border ${getStatusColor(
                              sale.status
                            )}`}
                          >
                            {getStatusLabel(sale.status)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <p className="text-sm text-[#DADADA]">
                          {new Date(sale.created_at).toLocaleDateString("pt-BR")}
                        </p>
                      </td>
                      {canManageOperations && (
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs text-[#A8B0AD]">Em breve</span>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}


      {/* MODAL DE DETALHES */}
      {selectedOperation && (
        <OperationDetailsModal
          operation={selectedOperation}
          onClose={() => setSelectedOperation(null)}
          onStatusChange={handleStatusChange}
          canManage={canManageOperations}
        />
      )}
    </div>
  );
}
