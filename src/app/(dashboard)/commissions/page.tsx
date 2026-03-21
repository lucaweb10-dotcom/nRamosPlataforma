"use client";

import { useState, useEffect } from "react";
import { DollarSign, Plus, Loader2, Pencil, Trash2, TrendingUp, Download, Calculator } from "lucide-react";
import { getCommissionsAction, createCommissionAction, updateCommissionAction, deleteCommissionAction } from "@/actions/commissions";
import { calculateCommissionsAction } from "@/actions/calculateCommissions";
import { getSalesAction } from "@/actions/sales";
import { exportToCSV, formatCommissionForExport } from "@/lib/utils/exportToCSV";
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
      const saleValue = selectedSale.final_value || selectedSale.sale_value || 0;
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
      const dataToExport = commissions.map(formatCommissionForExport);
      const filename = `comissoes_${new Date().toISOString().split('T')[0]}`;
      exportToCSV(dataToExport, filename);
      toast.success("Relatório exportado", `${commissions.length} comissões exportadas com sucesso`);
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

  const totalCommissions = commissions.reduce((sum, c) => sum + c.commission_value, 0);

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
                  disabled={commissions.length === 0}
                  className="flex items-center gap-2 px-4 py-2 bg-[#2ECC71] text-white rounded-lg font-medium hover:bg-[#2ECC71]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="w-5 h-5" />
                  Exportar CSV
                </button>
                {userRole === "ADMIN" && (
                  <>
                    <button
                      onClick={handleCalculateCommissions}
                      disabled={isSubmitting}
                      className="flex items-center gap-2 px-4 py-2 bg-[#3FA7FF] text-white rounded-lg font-medium hover:bg-[#3FA7FF]/90 transition-colors disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Calculator className="w-5 h-5" />
                      )}
                      Calcular Automático
                    </button>
                    <button
                      onClick={() => setShowForm(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-[#FB3640] text-white rounded-lg font-medium hover:bg-[#FB3640]/90 transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                      Nova Comissão
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </div>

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
          <p className="text-2xl font-bold text-[#3FA7FF]">{commissions.length}</p>
        </div>

        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#F5A524]/10 rounded-lg">
              <DollarSign className="w-5 h-5 text-[#F5A524]" />
            </div>
            <p className="text-xs font-medium text-[#A8B0AD] uppercase">Ticket Médio</p>
          </div>
          <p className="text-2xl font-bold text-[#F5A524]">
            {commissions.length > 0
              ? (totalCommissions / commissions.length).toLocaleString("pt-BR", {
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
                        {(sale.final_value || sale.sale_value || 0).toLocaleString("pt-BR")}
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

      {/* TABELA */}
      {!showForm && (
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
                {commissions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <DollarSign className="w-12 h-12 text-[#A8B0AD] opacity-50 mx-auto mb-3" />
                      <p className="text-sm text-[#A8B0AD]">Nenhuma comissão cadastrada</p>
                    </td>
                  </tr>
                ) : (
                  commissions.map((commission) => {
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
                            {new Date(sale?.created_at || "").toLocaleDateString("pt-BR")}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-[#DADADA]">{seller?.full_name || "N/A"}</p>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <p className="text-sm font-semibold text-[#DADADA]">
                            {(sale?.final_value || sale?.sale_value || 0).toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="px-2 py-1 bg-[#3FA7FF]/10 text-[#3FA7FF] text-xs font-medium rounded">
                            {commission.commission_percentage.toFixed(2)}%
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
    </div>
  );
}
