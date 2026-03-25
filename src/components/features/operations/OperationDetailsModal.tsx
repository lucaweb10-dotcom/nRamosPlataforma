"use client";

import { useState } from "react";
import { X, MapPin, Calendar, User, Package, DollarSign, Shield, Phone, FileText, Clock, Truck, Download } from "lucide-react";
import { exportOperationToPDF } from "@/lib/utils/exportToPDF";
import type { Sale } from "@/types";

type OperationDetailsModalProps = {
  operation: Sale;
  onClose: () => void;
  onStatusChange: (operationId: string, newStatus: string) => Promise<void>;
  canManage: boolean;
};

export default function OperationDetailsModal({ operation, onClose, onStatusChange, canManage }: OperationDetailsModalProps) {
  const [isChangingStatus, setIsChangingStatus] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>(operation.status);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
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

  const handleStatusChange = async () => {
    if (selectedStatus === operation.status) return;
    
    setIsChangingStatus(true);
    await onStatusChange(operation.id, selectedStatus);
    setIsChangingStatus(false);
  };

  const generatePDF = () => {
    const filename = `operacao_${operation.client_name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}`;
    exportOperationToPDF(operation, filename);
  };

  const sellerProfile = Array.isArray(operation.profiles) ? operation.profiles[0] : operation.profiles;
  const sellerName = sellerProfile?.full_name || "N/A";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-2xl border-2 border-[#19352D] max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-[#0E1F18] to-[#071A13] border-b-2 border-[#19352D] p-6 flex items-start justify-between">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-[#DADADA] mb-2">{operation.title}</h2>
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-lg text-xs font-bold border ${getStatusColor(operation.status)}`}>
                {getStatusLabel(operation.status)}
              </span>
              <span className="text-xs text-[#A8B0AD]">ID: {operation.id.slice(0, 8)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={generatePDF}
              className="p-2 bg-[#FB3640] hover:bg-[#FB3640]/80 rounded-lg transition-colors group"
              title="Baixar PDF"
            >
              <Download className="w-5 h-5 text-white" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-[#19352D] rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-[#A8B0AD]" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Client Info */}
          <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
            <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
              <Package className="w-4 h-4 text-[#FB3640]" />
              Informações do Cliente
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-[#A8B0AD] mb-1">Nome</p>
                <p className="text-sm font-semibold text-[#DADADA]">{operation.client_name || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs text-[#A8B0AD] mb-1">Telefone</p>
                <p className="text-sm font-semibold text-[#DADADA]">{operation.client_phone || "N/A"}</p>
              </div>
              {operation.client_email && (
                <div>
                  <p className="text-xs text-[#A8B0AD] mb-1">Email</p>
                  <p className="text-sm font-semibold text-[#DADADA]">{operation.client_email}</p>
                </div>
              )}
              {operation.client_cpf_cnpj && (
                <div>
                  <p className="text-xs text-[#A8B0AD] mb-1">CPF/CNPJ</p>
                  <p className="text-sm font-semibold text-[#DADADA]">{operation.client_cpf_cnpj}</p>
                </div>
              )}
              {operation.client_address && (
                <div className="md:col-span-2">
                  <p className="text-xs text-[#A8B0AD] mb-1">Endereço</p>
                  <p className="text-sm font-semibold text-[#DADADA]">{operation.client_address}</p>
                </div>
              )}
            </div>
          </div>

          {/* Route */}
          <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
            <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FB3640]" />
              Rota
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#2ECC71]/10 rounded-lg">
                  <MapPin className="w-4 h-4 text-[#2ECC71]" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-[#A8B0AD] mb-1">Origem</p>
                  <p className="text-sm font-semibold text-[#DADADA]">
                    {operation.origin_city || "N/A"}
                  </p>
                  {operation.origin_address && (
                    <p className="text-xs text-[#A8B0AD] mt-1">{operation.origin_address}</p>
                  )}
                  {operation.origin_neighborhood && (
                    <p className="text-xs text-[#A8B0AD]">Bairro: {operation.origin_neighborhood}</p>
                  )}
                  {operation.origin_zipcode && (
                    <p className="text-xs text-[#A8B0AD]">CEP: {operation.origin_zipcode}</p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#FB3640]/10 rounded-lg">
                  <MapPin className="w-4 h-4 text-[#FB3640]" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-[#A8B0AD] mb-1">Destino</p>
                  <p className="text-sm font-semibold text-[#DADADA]">
                    {operation.destination_city || "N/A"}
                  </p>
                  {operation.destination_address && (
                    <p className="text-xs text-[#A8B0AD] mt-1">{operation.destination_address}</p>
                  )}
                  {operation.destination_neighborhood && (
                    <p className="text-xs text-[#A8B0AD]">Bairro: {operation.destination_neighborhood}</p>
                  )}
                  {operation.destination_zipcode && (
                    <p className="text-xs text-[#A8B0AD]">CEP: {operation.destination_zipcode}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Financial */}
          <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
            <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#2ECC71]" />
              Valores
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-[#A8B0AD] mb-1">Valor da Venda</p>
                <p className="text-lg font-bold text-[#2ECC71]">{formatCurrency(operation.sale_value)}</p>
              </div>
              {operation.insurance_value && operation.insurance_value > 0 && (
                <div>
                  <p className="text-xs text-[#A8B0AD] mb-1">Seguro</p>
                  <p className="text-lg font-bold text-[#3FA7FF]">{formatCurrency(operation.insurance_value)}</p>
                </div>
              )}
              {operation.estimated_cost && operation.estimated_cost > 0 && (
                <div>
                  <p className="text-xs text-[#A8B0AD] mb-1">Custo Estimado</p>
                  <p className="text-sm font-semibold text-[#F5A524]">{formatCurrency(operation.estimated_cost)}</p>
                </div>
              )}
              {operation.profit && operation.profit > 0 && (
                <div>
                  <p className="text-xs text-[#A8B0AD] mb-1">Lucro Estimado</p>
                  <p className="text-sm font-semibold text-[#2ECC71]">{formatCurrency(operation.profit)}</p>
                </div>
              )}
            </div>
            {operation.insurance_value && operation.insurance_value > 0 && (
              <div className="mt-3 pt-3 border-t border-[#19352D]">
                <p className="text-xs text-[#A8B0AD] mb-1">Valor Total (com seguro)</p>
                <p className="text-xl font-bold text-[#DADADA]">
                  {formatCurrency(operation.sale_value + operation.insurance_value)}
                </p>
              </div>
            )}
          </div>

          {/* Dates & Type */}
          <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
            <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#3FA7FF]" />
              Datas e Tipo de Mudança
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-[#A8B0AD] mb-1">Criada em</p>
                <p className="text-sm font-semibold text-[#DADADA]">{formatDateTime(operation.created_at)}</p>
              </div>
              {operation.sale_date && (
                <div>
                  <p className="text-xs text-[#A8B0AD] mb-1">Data da Venda</p>
                  <p className="text-sm font-semibold text-[#DADADA]">{formatDate(operation.sale_date)}</p>
                </div>
              )}
              {operation.move_date && (
                <div>
                  <p className="text-xs text-[#A8B0AD] mb-1">Data Prevista de Operação</p>
                  <p className="text-sm font-semibold text-[#F5A524]">{formatDate(operation.move_date)}</p>
                </div>
              )}
              {operation.move_type && (
                <div>
                  <p className="text-xs text-[#A8B0AD] mb-1">Tipo de Mudança</p>
                  <p className="text-sm font-semibold text-[#DADADA]">{operation.move_type}</p>
                </div>
              )}
            </div>
          </div>

          {/* Seller */}
          <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
            <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-[#FB3640]" />
              Vendedor
            </h3>
            <p className="text-sm font-semibold text-[#DADADA]">{sellerName}</p>
          </div>

          {/* Observations */}
          <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
            <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#A8B0AD]" />
              Observações
            </h3>
            {operation.observations ? (
              <p className="text-sm text-[#DADADA] whitespace-pre-wrap leading-relaxed">{operation.observations}</p>
            ) : (
              <p className="text-sm text-[#A8B0AD] italic">Nenhuma observação registrada</p>
            )}
          </div>

          {/* Status Change */}
          {canManage && (
            <div className="bg-gradient-to-br from-[#FB3640]/10 to-[#FB3640]/5 rounded-xl border-2 border-[#FB3640]/20 p-4">
              <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#FB3640]" />
                Alterar Status
              </h3>
              <div className="space-y-3">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-4 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
                >
                  <option value="ORCAMENTO">Orçamento</option>
                  <option value="APROVADO">Aprovado</option>
                  <option value="EM_OPERACAO">Em Operação</option>
                  <option value="CONCLUIDO">Concluído</option>
                  <option value="CANCELADO">Cancelado</option>
                </select>
                {selectedStatus !== operation.status && (
                  <button
                    onClick={handleStatusChange}
                    disabled={isChangingStatus}
                    className="w-full px-4 py-2 bg-gradient-to-r from-[#FB3640] to-[#FB3640]/80 rounded-lg text-white font-bold hover:from-[#FB3640]/90 hover:to-[#FB3640]/70 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isChangingStatus ? "Atualizando..." : "Confirmar Alteração"}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gradient-to-r from-[#0E1F18] to-[#071A13] border-t-2 border-[#19352D] p-4">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-[#19352D] hover:bg-[#19352D]/80 rounded-lg text-[#DADADA] font-semibold transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
