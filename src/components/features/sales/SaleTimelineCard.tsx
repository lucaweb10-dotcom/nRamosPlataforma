"use client";

import { useState } from "react";
import { User, MapPin, DollarSign, Shield, Phone, Trash2, Clock, Eye, X, Calendar, UserPlus, ChevronDown, MoreVertical, Printer, Edit } from "lucide-react";
import type { Sale } from "@/types";
import { SALE_STATUS_OPTIONS } from "@/lib/constants/sales";
import EditSaleModal from "./EditSaleModal";
import { useToast } from "@/components/providers/ToastProvider";
import { exportOperationToPDF } from "@/lib/utils/exportToPDF";

type SaleTimelineCardProps = {
  sale: Sale;
  onDelete: (id: string) => void;
  onStatusChange?: (id: string, newStatus: string) => void;
  sellers?: Array<{ id: string; full_name: string }>;
  userRole?: string;
};

export default function SaleTimelineCard({ sale, onDelete, onStatusChange, sellers = [], userRole }: SaleTimelineCardProps) {
  const toast = useToast();
  const [showDetails, setShowDetails] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancellationReason, setCancellationReason] = useState("");
  const [editFormData, setEditFormData] = useState({
    client_name: sale.client_name,
    client_phone: sale.client_phone || "",
    sale_value: sale.sale_value?.toString() || "",
    insurance_value: sale.insurance_value?.toString() || "",
    origin_city: sale.origin_city || "",
    destination_city: sale.destination_city || "",
    sale_date: sale.sale_date?.split("T")[0] || "",
    move_date: sale.move_date?.split("T")[0] || "",
    observations: sale.observations || "",
    seller_id: sale.seller_id,
  });
  const sellerProfile = Array.isArray(sale.profiles) ? sale.profiles[0] : sale.profiles;
  const sellerName = sellerProfile?.full_name || "N/A";
  
  // Buscar nome do vendedor auxiliar
  const auxiliarySeller = sellers.find(s => s.id === sale.auxiliary_seller_id);
  const auxiliarySellerName = auxiliarySeller?.full_name || "Auxiliar";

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
    const datePart = dateStr.split("T")[0];
    const date = new Date(datePart + "T00:00:00");
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString("pt-BR", { 
      day: "2-digit", 
      month: "2-digit", 
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ORCAMENTO":
        return "bg-[#3FA7FF]/20 border-[#3FA7FF]/30 text-[#3FA7FF]";
      case "APROVADO":
        return "bg-[#2ECC71]/20 border-[#2ECC71]/30 text-[#2ECC71]";
      case "EM_OPERACAO":
        return "bg-[#F5A524]/20 border-[#F5A524]/30 text-[#F5A524]";
      case "CONCLUIDO":
        return "bg-[#2ECC71]/20 border-[#2ECC71]/30 text-[#2ECC71]";
      case "CANCELADO":
        return "bg-[#FB3640]/20 border-[#FB3640]/30 text-[#FB3640]";
      default:
        return "bg-[#A8B0AD]/20 border-[#A8B0AD]/30 text-[#A8B0AD]";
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

  const handleStatusChange = (newStatus: string) => {
    if (newStatus === "CANCELADO") {
      setShowCancelModal(true);
      setShowStatusDropdown(false);
      return;
    }
    
    // Validar se há data de operação para status EM_OPERACAO ou CONCLUIDO
    if ((newStatus === "EM_OPERACAO" || newStatus === "CONCLUIDO") && !sale.move_date) {
      toast.error(
        "Data de operação obrigatória",
        "Para alterar o status para 'Em Operação' ou 'Concluído', é necessário adicionar a data prevista de operação. Edite a venda e adicione a data antes de alterar o status."
      );
      setShowStatusDropdown(false);
      return;
    }
    
    if (onStatusChange) {
      onStatusChange(sale.id, newStatus);
    }
    setShowStatusDropdown(false);
  };

  const handleCancelSale = async () => {
    if (!cancellationReason.trim()) {
      toast.error("Campo obrigatório", "Por favor, informe o motivo do cancelamento");
      return;
    }
    
    try {
      const { updateSaleAction } = await import('@/actions/sales');
      const result = await updateSaleAction(sale.id, {
        status: "CANCELADO",
        cancellation_reason: cancellationReason,
      });
      
      if (!result.error) {
        toast.success("Venda cancelada", "O motivo do cancelamento foi registrado");
        setShowCancelModal(false);
        setCancellationReason("");
        window.location.reload();
      } else {
        toast.error("Erro ao cancelar", result.error);
      }
    } catch (error) {
      toast.error("Erro ao cancelar", "Não foi possível cancelar a venda");
    }
  };

  const handleDeleteClick = () => {
    if (userRole !== "ADMIN") {
      toast.error(
        "Permissão negada",
        "Apenas administradores podem excluir vendas. Se você deseja cancelar esta venda, use a opção 'Cancelar' no menu de status."
      );
      setShowActionsMenu(false);
      return;
    }
    
    if (confirm("Tem certeza que deseja EXCLUIR esta venda?\n\nEsta ação não pode ser desfeita.")) {
      onDelete(sale.id);
      setShowActionsMenu(false);
    }
  };

  const handleEditSave = async () => {
    const updateData: Partial<Sale> = {
      client_name: editFormData.client_name,
      client_phone: editFormData.client_phone || undefined,
      sale_value: parseFloat(editFormData.sale_value),
      insurance_value: editFormData.insurance_value ? parseFloat(editFormData.insurance_value) : undefined,
      origin_city: editFormData.origin_city || undefined,
      destination_city: editFormData.destination_city || undefined,
      sale_date: editFormData.sale_date || undefined,
      move_date: editFormData.move_date || undefined,
      observations: editFormData.observations || undefined,
    };
    
    // Apenas ADMIN pode alterar vendedor
    if (userRole === "ADMIN" && editFormData.seller_id && editFormData.seller_id !== sale.seller_id) {
      updateData.seller_id = editFormData.seller_id;
    }

    try {
      const { updateSaleAction } = await import('@/actions/sales');
      const result = await updateSaleAction(sale.id, updateData);
      
      if (!result.error) {
        toast.success("Venda atualizada", "As alterações foram salvas com sucesso");
        setShowEditModal(false);
        window.location.reload();
      } else {
        toast.error("Erro ao atualizar", result.error);
      }
    } catch (error) {
      toast.error("Erro ao atualizar", "Não foi possível atualizar a venda");
    }
  };

  const generatePDF = () => {
    const filename = `venda_${sale.client_name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}`;
    exportOperationToPDF(sale, filename);
  };

  return (
    <div className={`group bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 p-3 hover:border-[#FB3640]/30 transition-all cursor-pointer ${
      !sale.move_date ? 'border-[#F5A524] border-dashed' : 'border-[#19352D]'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-bold text-[#DADADA]">{sale.client_name}</h3>
            {sale.client_phone && (
              <span className="text-xs text-[#A8B0AD]">• {sale.client_phone}</span>
            )}
            {!sale.move_date && (
              <span className="px-1.5 py-0.5 bg-[#F5A524]/20 border border-[#F5A524] rounded text-[10px] font-bold text-[#F5A524] uppercase">
                Sem Data
              </span>
            )}
          </div>
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5 text-xs text-[#A8B0AD]">
              <User className="w-3 h-3" />
              <span>{sellerName}</span>
            </div>
            {sale.auxiliary_seller_id && (
              <div className="flex items-center gap-1 text-[10px] text-[#A8B0AD]/70 ml-4">
                <UserPlus className="w-2.5 h-2.5" />
                <span>+ {auxiliarySellerName}</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (sale.status === "CANCELADO") {
                  toast.info("Venda cancelada", "Não é possível alterar o status de uma venda cancelada");
                  return;
                }
                setShowStatusDropdown(!showStatusDropdown);
              }}
              disabled={sale.status === "CANCELADO"}
              className={`px-2 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1 transition-opacity ${
                sale.status === "CANCELADO" 
                  ? "opacity-60 cursor-not-allowed" 
                  : "hover:opacity-80 cursor-pointer"
              } ${getStatusColor(sale.status)}`}
              title={sale.status === "CANCELADO" ? "Vendas canceladas não podem ter o status alterado" : "Alterar status"}
            >
              {getStatusLabel(sale.status)}
              {sale.status !== "CANCELADO" && <ChevronDown className="w-3 h-3" />}
            </button>
            {showStatusDropdown && sale.status !== "CANCELADO" && (
              <div className="absolute right-0 top-full mt-1 bg-[#0E1F18] border-2 border-[#19352D] rounded-lg shadow-xl z-50 min-w-[140px]">
                {SALE_STATUS_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStatusChange(option.value);
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-semibold text-[#DADADA] hover:bg-[#19352D] transition-colors first:rounded-t-lg last:rounded-b-lg"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowActionsMenu(!showActionsMenu);
              }}
              className="p-1.5 hover:bg-[#19352D] rounded-lg transition-all"
              title="Ações"
            >
              <MoreVertical className="w-3.5 h-3.5 text-[#A8B0AD]" />
            </button>
            {showActionsMenu && (
              <div className="absolute right-0 top-full mt-1 bg-[#0E1F18] border-2 border-[#19352D] rounded-lg shadow-xl z-50 min-w-[140px]">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDetails(true);
                    setShowActionsMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left text-xs font-semibold text-[#DADADA] hover:bg-[#19352D] transition-colors flex items-center gap-2 first:rounded-t-lg"
                >
                  <Eye className="w-3.5 h-3.5 text-[#3FA7FF]" />
                  Ver detalhes
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (sale.status === "CANCELADO") {
                      toast.info("Venda cancelada", "Não é possível editar uma venda cancelada");
                      setShowActionsMenu(false);
                      return;
                    }
                    setShowEditModal(true);
                    setShowActionsMenu(false);
                  }}
                  disabled={sale.status === "CANCELADO"}
                  className={`w-full px-3 py-2 text-left text-xs font-semibold transition-colors flex items-center gap-2 ${
                    sale.status === "CANCELADO"
                      ? "text-[#A8B0AD] opacity-50 cursor-not-allowed"
                      : "text-[#DADADA] hover:bg-[#19352D]"
                  }`}
                  title={sale.status === "CANCELADO" ? "Vendas canceladas não podem ser editadas" : "Editar venda"}
                >
                  <Edit className="w-3.5 h-3.5 text-[#F5A524]" />
                  Editar venda
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteClick();
                  }}
                  className="w-full px-3 py-2 text-left text-xs font-semibold text-[#FB3640] hover:bg-[#19352D] transition-colors flex items-center gap-2 last:rounded-b-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir venda
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Info compacta */}
      <div className="space-y-2">
        {/* Valor */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-[#2ECC71]" />
            <span className="text-xs text-[#A8B0AD]">Valor</span>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-[#2ECC71]">{formatCurrency(sale.sale_value)}</p>
            {sale.insurance_value && sale.insurance_value > 0 && (
              <p className="text-[10px] text-[#3FA7FF]">+ {formatCurrency(sale.insurance_value)} (seguro)</p>
            )}
          </div>
        </div>

        {/* Rota */}
        {(sale.origin_city || sale.destination_city) && (
          <div className="flex items-center gap-2 text-xs">
            <MapPin className="w-3 h-3 text-[#FB3640] flex-shrink-0" />
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              <span className="text-[#DADADA] truncate">{sale.origin_city || "N/A"}</span>
              <span className="text-[#A8B0AD]">→</span>
              <span className="text-[#DADADA] truncate">{sale.destination_city || "N/A"}</span>
            </div>
          </div>
        )}

        {/* Datas */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3 h-3 text-[#A8B0AD]" />
            <div>
              <p className="text-[10px] text-[#A8B0AD]">Criada</p>
              <p className="text-[#DADADA] font-semibold">{formatDate(sale.created_at)}</p>
            </div>
          </div>
          {sale.sale_date && (
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3 h-3 text-[#2ECC71]" />
              <div>
                <p className="text-[10px] text-[#A8B0AD]">Venda</p>
                <p className="text-[#DADADA] font-semibold">{formatDate(sale.sale_date)}</p>
              </div>
            </div>
          )}
        </div>

        {/* Data da operação */}
        {sale.move_date && (
          <div className="flex items-center gap-1.5 text-xs">
            <Clock className="w-3 h-3 text-[#F5A524]" />
            <span className="text-[#A8B0AD]">Operação:</span>
            <span className="text-[#DADADA] font-semibold">{formatDate(sale.move_date)}</span>
          </div>
        )}

        {/* Observações */}
        {sale.observations && (
          <div className="pt-2 border-t border-[#19352D]">
            <p className="text-[10px] font-medium text-[#A8B0AD] mb-1">Observações:</p>
            <p className="text-xs text-[#DADADA] leading-relaxed line-clamp-2">{sale.observations}</p>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {showDetails && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowDetails(false)}>
          <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-2xl border-2 border-[#19352D] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-[#0E1F18] to-[#071A13] border-b-2 border-[#19352D] p-6 flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-[#DADADA] mb-2">Detalhes da Venda</h2>
                <p className="text-sm text-[#A8B0AD]">{sale.client_name}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={generatePDF}
                  className="p-2 hover:bg-[#2ECC71]/20 rounded-lg transition-colors group"
                  title="Imprimir/Gerar PDF"
                >
                  <Printer className="w-5 h-5 text-[#2ECC71] group-hover:scale-110 transition-transform" />
                </button>
                <button
                  onClick={() => setShowDetails(false)}
                  className="p-2 hover:bg-[#19352D] rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-[#A8B0AD]" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {/* Dates Section */}
              <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
                <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#FB3640]" />
                  Datas
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Data de Criação</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{formatDateTime(sale.created_at)}</p>
                  </div>
                  {sale.sale_date && (
                    <div>
                      <p className="text-xs text-[#A8B0AD] mb-1">Data da Venda (Contratação)</p>
                      <p className="text-sm font-semibold text-[#2ECC71]">{formatDate(sale.sale_date)}</p>
                    </div>
                  )}
                  {sale.move_date && (
                    <div>
                      <p className="text-xs text-[#A8B0AD] mb-1">Data Prevista de Operação (Mudança)</p>
                      <p className="text-sm font-semibold text-[#F5A524]">{formatDate(sale.move_date)}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Creator Section */}
              <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
                <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-[#FB3640]" />
                  Informações de Registro
                </h3>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Vendedor Responsável</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{sellerName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">ID da Venda</p>
                    <p className="text-xs font-mono text-[#A8B0AD]">{sale.id}</p>
                  </div>
                </div>
              </div>

              {/* Sale Info */}
              <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
                <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-[#2ECC71]" />
                  Valores
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#A8B0AD]">Valor da Venda</p>
                    <p className="text-lg font-bold text-[#2ECC71]">{formatCurrency(sale.sale_value)}</p>
                  </div>
                  {sale.insurance_value && sale.insurance_value > 0 && (
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-[#A8B0AD]">Seguro</p>
                      <p className="text-sm font-semibold text-[#3FA7FF]">{formatCurrency(sale.insurance_value)}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Route */}
              {(sale.origin_city || sale.destination_city) && (
                <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
                  <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#FB3640]" />
                    Rota
                  </h3>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <p className="text-xs text-[#2ECC71] mb-1">Origem</p>
                      <p className="text-sm font-semibold text-[#DADADA]">{sale.origin_city || "N/A"}</p>
                    </div>
                    <span className="text-[#A8B0AD]">→</span>
                    <div className="flex-1">
                      <p className="text-xs text-[#FB3640] mb-1">Destino</p>
                      <p className="text-sm font-semibold text-[#DADADA]">{sale.destination_city || "N/A"}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Observations */}
              {sale.observations && (
                <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
                  <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-2">Observações</h3>
                  <p className="text-sm text-[#A8B0AD]">{sale.observations}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <EditSaleModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        formData={editFormData}
        onFormChange={(field, value) => setEditFormData({ ...editFormData, [field]: value })}
        onSave={handleEditSave}
        sellers={sellers}
        userRole={userRole}
        currentSellerId={sale.seller_id}
      />

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowCancelModal(false)}>
          <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-2xl border-2 border-[#FB3640]/50 max-w-md w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-[#FB3640]/20 to-[#FB3640]/10 border-b-2 border-[#FB3640]/30 p-6">
              <h2 className="text-xl font-bold text-[#DADADA] mb-1">Cancelar Venda</h2>
              <p className="text-sm text-[#A8B0AD]">{sale.client_name}</p>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#DADADA] mb-2">
                  Motivo do Cancelamento *
                </label>
                <textarea
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  placeholder="Descreva o motivo do cancelamento desta venda..."
                  className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640] transition-colors resize-none"
                  rows={4}
                  required
                />
                <p className="text-xs text-[#A8B0AD] mt-1">Este motivo será registrado no histórico da venda</p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#19352D]">
                <button
                  onClick={() => {
                    setShowCancelModal(false);
                    setCancellationReason("");
                  }}
                  className="px-4 py-2 border border-[#19352D] text-[#DADADA] rounded-lg font-medium hover:border-[#19352D]/60 transition-colors text-sm"
                >
                  Voltar
                </button>
                <button
                  onClick={handleCancelSale}
                  disabled={!cancellationReason.trim()}
                  className="px-4 py-2 bg-[#FB3640] text-white rounded-lg font-medium hover:bg-[#FB3640]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Confirmar Cancelamento
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
