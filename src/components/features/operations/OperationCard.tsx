"use client";

import { MapPin, Calendar, User, Package, Clock, DollarSign, CheckCircle } from "lucide-react";
import type { Sale } from "@/types";

type OperationCardProps = {
  operation: Sale;
  onStatusChange?: (operationId: string, newStatus: string) => void;
  canManage: boolean;
  onClick?: () => void;
};

export default function OperationCard({ operation, onStatusChange, canManage, onClick }: OperationCardProps) {
  const handleCompleteOperation = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onStatusChange) return;
    
    if (confirm('Deseja concluir esta operação?')) {
      await onStatusChange(operation.id, 'CONCLUIDO');
    }
  };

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

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDENTE_OPERACAO":
        return "bg-[#F5A524]/10 text-[#F5A524] border-[#F5A524]/20";
      case "EM_OPERACAO":
        return "bg-[#3FA7FF]/10 text-[#3FA7FF] border-[#3FA7FF]/20";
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
      case "PENDENTE_OPERACAO":
        return "Pendente";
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

  const sellerProfile = Array.isArray(operation.profiles) ? operation.profiles[0] : operation.profiles;
  const sellerName = sellerProfile?.full_name || "N/A";

  return (
    <div 
      onClick={onClick}
      className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-4 hover:border-[#FB3640]/30 transition-all cursor-pointer"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-base font-bold text-[#DADADA] mb-1">{operation.title}</h3>
          <div className="flex items-center gap-2">
            <User className="w-3 h-3 text-[#A8B0AD]" />
            <span className="text-xs text-[#A8B0AD]">{sellerName}</span>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-lg text-xs font-semibold border ${getStatusColor(operation.status)}`}>
          {getStatusLabel(operation.status)}
        </span>
      </div>

      {/* Client Info */}
      <div className="mb-3 pb-3 border-b border-[#19352D]">
        <div className="flex items-center gap-2 mb-1">
          <Package className="w-3 h-3 text-[#FB3640]" />
          <span className="text-sm font-semibold text-[#DADADA]">{operation.client_name || "Cliente não informado"}</span>
        </div>
        {operation.client_phone && (
          <span className="text-xs text-[#A8B0AD] ml-5">{operation.client_phone}</span>
        )}
      </div>

      {/* Route */}
      <div className="mb-3 space-y-1.5">
        <div className="flex items-start gap-2">
          <MapPin className="w-3 h-3 text-[#2ECC71] mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-xs font-medium text-[#A8B0AD]">Origem</p>
            <p className="text-sm text-[#DADADA]">{operation.origin_city || operation.origin_address || "N/A"}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <MapPin className="w-3 h-3 text-[#FB3640] mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-xs font-medium text-[#A8B0AD]">Destino</p>
            <p className="text-sm text-[#DADADA]">{operation.destination_city || operation.destination_address || "N/A"}</p>
          </div>
        </div>
      </div>

      {/* Observations */}
      {operation.observations && (
        <div className="mb-3 pb-3 border-b border-[#19352D]">
          <p className="text-xs font-medium text-[#A8B0AD] mb-1">Observações:</p>
          <p className="text-xs text-[#DADADA] leading-relaxed">{operation.observations}</p>
        </div>
      )}

      {/* Footer */}
      <div className="pt-3 border-t border-[#19352D] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-[#F5A524]" />
              <span className="text-xs font-semibold text-[#F5A524]">
                Previsão: {formatDate(operation.move_date || operation.created_at)}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#A8B0AD]" />
              <span className="text-xs text-[#A8B0AD]">
                Criada: {formatDate(operation.created_at)}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-0.5">
            <div className="flex items-center gap-1">
              <DollarSign className="w-4 h-4 text-[#2ECC71]" />
              <span className="text-sm font-bold text-[#2ECC71]">
                {formatCurrency(operation.sale_value + (operation.insurance_value || 0))}
              </span>
            </div>
            <span className="text-[9px] text-[#A8B0AD]">Valor total (com seguro)</span>
          </div>
        </div>
        
        {canManage && operation.status === "EM_OPERACAO" && (
          <button
            onClick={handleCompleteOperation}
            className="w-full px-4 py-2 bg-[#2ECC71] hover:bg-[#2ECC71]/90 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <span className="text-sm font-semibold text-white">Concluir Venda</span>
          </button>
        )}
      </div>
    </div>
  );
}
