"use client";

import { useState, useEffect } from "react";
import { DollarSign, Plus, Loader2, Pencil, Trash2, TrendingUp, Download, Calculator, Filter, X, Calendar, User } from "lucide-react";
import { getCommissionsAction, createCommissionAction, updateCommissionAction, deleteCommissionAction } from "@/actions/commissions";
import { calculateCommissionsAction } from "@/actions/calculateCommissions";
import { getSalesAction } from "@/actions/sales";
import { exportCommissionsToPDF } from "@/lib/utils/exportToPDF";
import { useToast } from "@/components/providers/ToastProvider";
import type { Commission, Sale } from "@/types";

export default function CommissionsPage() {
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingCommission, setEditingCommission] = useState<Commission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [filterSeller, setFilterSeller] = useState<string>("all");
  const [filterPeriod, setFilterPeriod] = useState<string>("thisMonth");
  const [filterMonth, setFilterMonth] = useState<string>(new Date().toISOString().slice(0, 7));
  const [filterStartDate, setFilterStartDate] = useState<string>("");
  const [filterEndDate, setFilterEndDate] = useState<string>("");
  const [viewMode, setViewMode] = useState<"by_sale" | "by_seller">("by_sale");
  const toast = useToast();

  const [formData, setFormData] = useState({
    sale_id: "",
    seller_id: "",
    commission_percentage: 0,
    commission_value: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const { getUserProfileAction } = await import("@/actions/getUserProfile");
    
    // Calcular comissões automaticamente antes de carregar
    await calculateCommissionsAction();
    
    const [commissionsResult, salesResult, profileResult] = await Promise.all([
      getCommissionsAction(),
      getSalesAction(),
      getUserProfileAction(),
    ]);

    if (commissionsResult.error) {
      setError(commissionsResult.error);
    } else {
      setCommissions(commissionsResult.data);
    }

    if (!salesResult.error) {
      setSales(salesResult.data || []);
    }

    if (!profileResult.error && profileResult.data) {
      setUserRole(profileResult.data.role);
    }

    setIsLoading(false);
  };

  const handleSaleChange = (saleId: string) => {
    const selectedSale = sales.find((s) => s.id === saleId);
    if (selectedSale) {
      setFormData({
        ...formData,
        sale_id: saleId,
        seller_id: selectedSale.seller_id,
      });
    }
  };

  const calculateCommissionValue = (percentage: number) => {
    const selectedSale = sales.find((s) => s.id === formData.sale_id);
    if (selectedSale) {
      const saleValue = selectedSale.sale_value || 0;
      return (saleValue * percentage) / 100;
    }
    return 0;
  };

  const handlePercentageChange = (percentage: number) => {
    const value = calculateCommissionValue(percentage);
    setFormData({
      ...formData,
      commission_percentage: percentage,
      commission_value: value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (editingCommission) {
      const { error } = await updateCommissionAction(editingCommission.id, {
        commission_percentage: formData.commission_percentage,
        commission_value: formData.commission_value,
      });

      if (error) {
        toast.error("Erro ao atualizar comissão", error);
      } else {
        toast.success("Comissão atualizada", "As alterações foram salvas com sucesso");
        resetForm();
        loadData();
      }
    } else {
      const { error } = await createCommissionAction(formData);

      if (error) {
        toast.error("Erro ao criar comissão", error);
      } else {
        toast.success("Comissão criada", "A comissão foi cadastrada com sucesso");
        resetForm();
        loadData();
      }
    }

    setIsSubmitting(false);
  };

  const handleEdit = (commission: Commission) => {
    setEditingCommission(commission);
    setFormData({
      sale_id: commission.sale_id,
      seller_id: commission.seller_id,
      commission_percentage: commission.commission_percentage,
      commission_value: commission.commission_value,
    });
    setShowForm(true);
  };

  const handleDelete = async (commissionId: string) => {
    if (!confirm("Tem certeza que deseja excluir esta comissão?")) return;

    const { error } = await deleteCommissionAction(commissionId);

    if (error) {
      toast.error("Erro ao excluir comissão", error);
    } else {
      toast.success("Comissão excluída", "A comissão foi removida com sucesso");
      loadData();
    }
  };

  const handleExport = () => {
    try {
      const filename = `comissoes_${new Date().toISOString().split('T')[0]}`;
      
      // Montar informações do período para o PDF
      let periodInfo: { label: string; startDate?: string; endDate?: string; sellerName?: string } | undefined;
      
      if (filterPeriod === "thisMonth") {
        const currentMonth = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
        periodInfo = { label: `Mês Atual (${currentMonth})` };
      } else if (filterPeriod === "lastMonth") {
        const lastMonth = new Date();
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        const lastMonthStr = lastMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
        periodInfo = { label: `Mês Passado (${lastMonthStr})` };
      } else if (filterPeriod === "month") {
        const monthDate = new Date(filterMonth + "-01T12:00:00");
        const monthStr = monthDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
        periodInfo = { label: monthStr };
      } else if (filterPeriod === "custom" && filterStartDate && filterEndDate) {
        periodInfo = { 
          label: "Período Customizado", 
          startDate: filterStartDate, 
          endDate: filterEndDate 
        };
      } else if (filterPeriod === "all") {
        periodInfo = { label: "Todos os Períodos" };
      }
      
      // Adicionar nome do vendedor se houver filtro
      if (filterSeller !== "all") {
        const selectedSeller = uniqueSellers.find(s => s.id === filterSeller);
        if (selectedSeller && periodInfo) {
          periodInfo.sellerName = selectedSeller.name;
        }
      }
      
      exportCommissionsToPDF(filteredCommissions, filename, periodInfo);
      toast.success("PDF gerado", `${filteredCommissions.length} comissões exportadas com sucesso`);
    } catch (error: any) {
      toast.error("Erro ao exportar", error.message);
    }
  };

  const handleCalculateCommissions = async () => {
    setIsSubmitting(true);
    const { data, error } = await calculateCommissionsAction();

    if (error) {
      toast.error("Erro ao calcular", error);
    } else {
      const created = data?.created || 0;
      if (created > 0) {
        toast.success("Comissões calculadas", `${created} comissão(ões) criada(s) automaticamente`);
        loadData();
      } else {
        toast.info("Nenhuma nova comissão", "Todas as vendas já possuem comissão calculada");
      }
    }

    setIsSubmitting(false);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingCommission(null);
    setFormData({
      sale_id: "",
      seller_id: "",
      commission_percentage: 0,
      commission_value: 0,
    });
  };

  // Filtrar comissões
  const filteredCommissions = commissions.filter((commission) => {
    const sale = Array.isArray(commission.sale) ? commission.sale[0] : commission.sale;
    const seller = Array.isArray(commission.seller) ? commission.seller[0] : commission.seller;
    
    // Filtro por vendedor
    if (filterSeller !== "all" && commission.seller_id !== filterSeller) {
      return false;
    }
    
    // Filtro por período (usando sale_date da venda)
    if (filterPeriod === "month") {
      const saleDate = sale?.sale_date || sale?.created_at;
      if (saleDate) {
        const saleDateObj = new Date(saleDate);
        const saleMonth = saleDateObj.toISOString().slice(0, 7);
        if (saleMonth !== filterMonth) {
          return false;
        }
      }
    } else if (filterPeriod === "thisMonth") {
      const saleDate = sale?.sale_date || sale?.created_at;
      if (saleDate) {
        const saleDateObj = new Date(saleDate);
        const saleMonth = saleDateObj.toISOString().slice(0, 7);
        const currentMonth = new Date().toISOString().slice(0, 7);
        if (saleMonth !== currentMonth) {
          return false;
        }
      }
    } else if (filterPeriod === "lastMonth") {
      const saleDate = sale?.sale_date || sale?.created_at;
      if (saleDate) {
        const saleDateObj = new Date(saleDate);
        const lastMonth = new Date();
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        const lastMonthStr = lastMonth.toISOString().slice(0, 7);
        const saleMonth = saleDateObj.toISOString().slice(0, 7);
        if (saleMonth !== lastMonthStr) {
          return false;
        }
      }
    } else if (filterPeriod === "custom") {
      // Filtro por período customizado (entre datas)
      if (filterStartDate && filterEndDate) {
        const saleDate = sale?.sale_date || sale?.created_at;
        if (saleDate) {
          const saleDateObj = new Date(saleDate);
          const startDate = new Date(filterStartDate + "T00:00:00");
          const endDate = new Date(filterEndDate + "T23:59:59");
          
          if (saleDateObj < startDate || saleDateObj > endDate) {
            return false;
          }
        }
      }
    }
    
    return true;
  });

  const totalCommissions = filteredCommissions.reduce((sum, c) => sum + c.commission_value, 0);
  
  // Agrupar comissões por vendedor
  const commissionsBySeller = filteredCommissions.reduce((acc, commission) => {
    const sellerId = commission.seller_id;
    const seller = Array.isArray(commission.seller) ? commission.seller[0] : commission.seller;
    const sale = Array.isArray(commission.sale) ? commission.sale[0] : commission.sale;
    
    if (!acc[sellerId]) {
      acc[sellerId] = {
        seller_id: sellerId,
        seller_name: seller?.full_name || "N/A",
        total_commission: 0,
        total_sales_value: 0,
        sales_count: 0,
      };
    }
    
    acc[sellerId].total_commission += commission.commission_value;
    acc[sellerId].total_sales_value += sale?.sale_value || 0;
    acc[sellerId].sales_count += 1;
    
    return acc;
  }, {} as Record<string, { seller_id: string; seller_name: string; total_commission: number; total_sales_value: number; sales_count: number }>);
  
  const sellerStats = Object.values(commissionsBySeller).sort((a, b) => b.total_commission - a.total_commission);
  
  // Obter lista única de vendedores
  const uniqueSellers = Array.from(
    new Map(
      commissions.map((c) => {
        const seller = Array.isArray(c.seller) ? c.seller[0] : c.seller;
        return [c.seller_id, { id: c.seller_id, name: seller?.full_name || "N/A" }];
      })
    ).values()
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#FB3640] animate-spin" />
          <p className="text-sm text-[#A8B0AD]">Carregando comissões...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#DADADA]">Gestão de Comissões</h1>
          <p className="text-sm text-[#A8B0AD] mt-1">Controle financeiro de comissões</p>
        </div>
        <div className="bg-[#FB3640]/10 border border-[#FB3640] rounded-lg p-4">
          <p className="text-sm text-[#FB3640]">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#DADADA]">Gestão de Comissões</h1>
          <p className="text-sm text-[#A8B0AD] mt-1">
            {showForm
              ? editingCommission
                ? "Editando comissão"
                : "Nova comissão"
              : "Controle financeiro de comissões"}
          </p>
        </div>
        {!showForm && (
          <div className="flex items-center gap-3">
            {userRole !== "VENDEDOR" && (
              <>
                <button
                  onClick={handleExport}
                  disabled={filteredCommissions.length === 0}
                  className="flex items-center gap-2 px-4 py-2 bg-[#FB3640] text-white rounded-lg font-medium hover:bg-[#FB3640]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="w-5 h-5" />
                  Exportar PDF
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* FILTROS */}
      {!showForm && (
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-4">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-4 h-4 text-[#FB3640]" />
            <h3 className="text-sm font-semibold text-[#DADADA]">Filtros</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Filtro de Visualização */}
            <div>
              <label className="block text-xs font-medium text-[#A8B0AD] mb-2">
                <TrendingUp className="w-3 h-3 inline mr-1" />
                Visualização
              </label>
              <select
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value as "by_sale" | "by_seller")}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640] transition-colors"
              >
                <option value="by_sale">Por Venda</option>
                <option value="by_seller">Por Vendedor</option>
              </select>
            </div>

            {/* Filtro por Vendedor - Oculto para vendedores (já veem apenas suas comissões) */}
            {userRole !== "VENDEDOR" && (
              <div>
                <label className="block text-xs font-medium text-[#A8B0AD] mb-2">
                  <User className="w-3 h-3 inline mr-1" />
                  Vendedor
                </label>
                <select
                  value={filterSeller}
                  onChange={(e) => setFilterSeller(e.target.value)}
                  className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640] transition-colors"
                >
                  <option value="all">Todos os vendedores</option>
                  {uniqueSellers.map((seller) => (
                    <option key={seller.id} value={seller.id}>
                      {seller.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Filtro por Período */}
            <div>
              <label className="block text-xs font-medium text-[#A8B0AD] mb-2">
                <Calendar className="w-3 h-3 inline mr-1" />
                Período
              </label>
              <select
                value={filterPeriod}
                onChange={(e) => setFilterPeriod(e.target.value)}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640] transition-colors"
              >
                <option value="all">Todos os períodos</option>
                <option value="thisMonth">Mês atual</option>
                <option value="lastMonth">Mês passado</option>
                <option value="month">Mês específico</option>
                <option value="custom">Período customizado</option>
              </select>
            </div>

            {/* Seletor de Mês (quando período = month) */}
            {filterPeriod === "month" && (
              <div>
                <label className="block text-xs font-medium text-[#A8B0AD] mb-2">
                  Selecionar Mês
                </label>
                <input
                  type="month"
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                  className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640] transition-colors"
                />
              </div>
            )}

            {/* Seletor de Período Customizado (quando período = custom) */}
            {filterPeriod === "custom" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#A8B0AD] mb-2">
                    Data Inicial
                  </label>
                  <input
                    type="date"
                    value={filterStartDate}
                    onChange={(e) => setFilterStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#A8B0AD] mb-2">
                    Data Final
                  </label>
                  <input
                    type="date"
                    value={filterEndDate}
                    onChange={(e) => setFilterEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640] transition-colors"
                  />
                </div>
              </>
            )}

            {/* Botão Limpar Filtros */}
            {(filterSeller !== "all" || filterPeriod !== "thisMonth") && (
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setFilterSeller("all");
                    setFilterPeriod("thisMonth");
                    setFilterStartDate("");
                    setFilterEndDate("");
                  }}
                  className="w-full px-3 py-2 bg-[#19352D] text-[#DADADA] rounded-lg text-sm font-medium hover:bg-[#19352D]/70 transition-colors flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Limpar Filtros
                </button>
              </div>
            )}
          </div>

          {/* Indicador de Filtros Ativos */}
          {(filterSeller !== "all" || filterPeriod !== "thisMonth") && (
            <div className="mt-3 pt-3 border-t border-[#19352D]">
              <p className="text-xs text-[#A8B0AD]">
                Mostrando <span className="text-[#FB3640] font-semibold">{filteredCommissions.length}</span> de {commissions.length} comissões
              </p>
            </div>
          )}
          
          {/* Indicador de Filtro Padrão */}
          {filterSeller === "all" && filterPeriod === "thisMonth" && (
            <div className="mt-3 pt-3 border-t border-[#19352D]">
              <p className="text-xs text-[#A8B0AD]">
                📅 Exibindo comissões do <span className="text-[#2ECC71] font-semibold">mês atual</span>
              </p>
            </div>
          )}
        </div>
      )}

      {/* RESUMO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#2ECC71]/10 rounded-lg">
              <DollarSign className="w-5 h-5 text-[#2ECC71]" />
            </div>
            <p className="text-xs font-medium text-[#A8B0AD] uppercase">Total em Comissões</p>
          </div>
          <p className="text-2xl font-bold text-[#2ECC71]">
            {totalCommissions.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
          </p>
        </div>

        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#3FA7FF]/10 rounded-lg">
              <TrendingUp className="w-5 h-5 text-[#3FA7FF]" />
            </div>
            <p className="text-xs font-medium text-[#A8B0AD] uppercase">Comissões Cadastradas</p>
          </div>
          <p className="text-2xl font-bold text-[#3FA7FF]">{filteredCommissions.length}</p>
        </div>

        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#F5A524]/10 rounded-lg">
              <DollarSign className="w-5 h-5 text-[#F5A524]" />
            </div>
            <p className="text-xs font-medium text-[#A8B0AD] uppercase">Ticket Médio</p>
          </div>
          <p className="text-2xl font-bold text-[#F5A524]">
            {filteredCommissions.length > 0
              ? (totalCommissions / filteredCommissions.length).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })
              : "R$ 0,00"}
          </p>
        </div>
      </div>

      {/* FORMULÁRIO */}
      {showForm && (
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <h2 className="text-lg font-semibold text-[#DADADA] mb-6">
            {editingCommission ? "Editar Comissão" : "Nova Comissão"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                  Venda *
                </label>
                <select
                  required
                  disabled={!!editingCommission}
                  value={formData.sale_id}
                  onChange={(e) => handleSaleChange(e.target.value)}
                  className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors disabled:opacity-50"
                >
                  <option value="">Selecione uma venda</option>
                  {sales
                    .filter((s) => s.status !== "CANCELADO")
                    .map((sale) => (
                      <option key={sale.id} value={sale.id}>
                        {sale.client_name || sale.title} - R${" "}
                        {(sale.sale_value || 0).toLocaleString("pt-BR")}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                  Percentual (%) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  max="100"
                  step="0.01"
                  value={formData.commission_percentage}
                  onChange={(e) => handlePercentageChange(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                Valor da Comissão (calculado automaticamente)
              </label>
              <input
                type="text"
                disabled
                value={formData.commission_value.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#2ECC71] font-semibold opacity-75"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#19352D]">
              <button
                type="button"
                onClick={resetForm}
                disabled={isSubmitting}
                className="px-6 py-2 border border-[#19352D] text-[#DADADA] rounded-lg font-medium hover:border-[#19352D]/60 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-[#FB3640] text-white rounded-lg font-medium hover:bg-[#FB3640]/90 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  "Salvar Comissão"
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* VISUALIZAÇÃO POR VENDA */}
      {!showForm && viewMode === "by_sale" && (
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#071A13] border-b border-[#19352D]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase">
                    Venda
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase">
                    Vendedor
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-[#A8B0AD] uppercase">
                    Valor Venda
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-[#A8B0AD] uppercase">
                    %
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-[#A8B0AD] uppercase">
                    Comissão
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-[#A8B0AD] uppercase">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19352D]">
                {filteredCommissions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <DollarSign className="w-12 h-12 text-[#A8B0AD] opacity-50 mx-auto mb-3" />
                      <p className="text-sm text-[#A8B0AD]">
                        {commissions.length === 0 
                          ? "Nenhuma comissão cadastrada" 
                          : "Nenhuma comissão encontrada com os filtros aplicados"}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredCommissions.map((commission) => {
                    const sale = Array.isArray(commission.sale)
                      ? commission.sale[0]
                      : commission.sale;
                    const seller = Array.isArray(commission.seller)
                      ? commission.seller[0]
                      : commission.seller;

                    return (
                      <tr key={commission.id} className="hover:bg-[#071A13] transition-colors">
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-[#DADADA]">
                            {sale?.client_name || sale?.title || "N/A"}
                          </p>
                          <p className="text-xs text-[#A8B0AD]">
                            {sale?.sale_date 
                              ? new Date(sale.sale_date + "T00:00:00").toLocaleDateString("pt-BR")
                              : new Date(sale?.created_at || "").toLocaleDateString("pt-BR")}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-[#DADADA]">{seller?.full_name || "N/A"}</p>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <p className="text-sm font-semibold text-[#DADADA]">
                            {(sale?.sale_value || 0).toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="px-2 py-1 bg-[#3FA7FF]/10 text-[#3FA7FF] text-xs font-medium rounded">
                            {(commission.commission_percentage || 0).toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <p className="text-sm font-bold text-[#2ECC71]">
                            {commission.commission_value.toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {userRole === "ADMIN" ? (
                              <>
                                <button
                                  onClick={() => handleEdit(commission)}
                                  className="p-2 hover:bg-[#19352D] rounded-lg transition-colors"
                                  title="Editar"
                                >
                                  <Pencil className="w-4 h-4 text-[#3FA7FF]" />
                                </button>
                                <button
                                  onClick={() => handleDelete(commission.id)}
                                  className="p-2 hover:bg-[#19352D] rounded-lg transition-colors"
                                  title="Excluir"
                                >
                                  <Trash2 className="w-4 h-4 text-[#FB3640]" />
                                </button>
                              </>
                            ) : (
                              <span className="text-xs text-[#A8B0AD] italic">Somente visualização</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VISUALIZAÇÃO POR VENDEDOR */}
      {!showForm && viewMode === "by_seller" && (
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#071A13] border-b border-[#19352D]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase">
                    Vendedor
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-[#A8B0AD] uppercase">
                    Qtd. Vendas
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-[#A8B0AD] uppercase">
                    Total Vendido
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-[#A8B0AD] uppercase">
                    Total Comissões
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19352D]">
                {sellerStats.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-12 text-center">
                      <User className="w-12 h-12 text-[#A8B0AD] opacity-50 mx-auto mb-3" />
                      <p className="text-sm text-[#A8B0AD]">
                        Nenhum vendedor com comissões no período selecionado
                      </p>
                    </td>
                  </tr>
                ) : (
                  sellerStats.map((seller) => (
                    <tr key={seller.seller_id} className="hover:bg-[#071A13] transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#FB3640]/20 flex items-center justify-center">
                            <User className="w-5 h-5 text-[#FB3640]" />
                          </div>
                          <p className="text-sm font-semibold text-[#DADADA]">{seller.seller_name}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="px-3 py-1 bg-[#3FA7FF]/10 text-[#3FA7FF] text-sm font-semibold rounded-full">
                          {seller.sales_count}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <p className="text-sm font-semibold text-[#DADADA]">
                          {seller.total_sales_value.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          })}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <p className="text-base font-bold text-[#2ECC71]">
                          {seller.total_commission.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          })}
                        </p>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
