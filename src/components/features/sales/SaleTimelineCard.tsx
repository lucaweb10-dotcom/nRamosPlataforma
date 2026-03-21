"use client";

import { useState } from "react";
import { User, MapPin, DollarSign, Shield, Phone, Trash2, Clock, Eye, X, Calendar, UserPlus } from "lucide-react";
import type { Sale } from "@/types";

type SaleTimelineCardProps = {
  sale: Sale;
  onDelete: (id: string) => void;
};

export default function SaleTimelineCard({ sale, onDelete }: SaleTimelineCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const sellerProfile = Array.isArray(sale.profiles) ? sale.profiles[0] : sale.profiles;
  const sellerName = sellerProfile?.full_name || "N/A";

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
      case "PENDENTE_OPERACAO":
        return "bg-[#F5A524]/20 border-[#F5A524]/30 text-[#F5A524]";
      case "EM_OPERACAO":
        return "bg-[#3FA7FF]/20 border-[#3FA7FF]/30 text-[#3FA7FF]";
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

  return (
    <div className="group bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-4 hover:border-[#FB3640]/50 transition-all duration-300 hover:shadow-xl">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FB3640] to-[#FB3640]/60 flex items-center justify-center text-white font-bold text-sm shadow-lg">
            {sellerName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-base font-bold text-[#DADADA]">{sale.client_name}</h3>
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${getStatusColor(sale.status)}`}>
                {getStatusLabel(sale.status)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#A8B0AD]">
              <User className="w-3 h-3" />
              <span>{sellerName}</span>
              <span className="text-[#19352D]">•</span>
              <Clock className="w-3 h-3 text-[#F5A524]" />
              <span className="text-[#F5A524] font-semibold">Operação:</span>
              <span>{formatDate(sale.move_date || sale.created_at)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowDetails(true)}
            className="opacity-0 group-hover:opacity-100 p-2 hover:bg-[#3FA7FF]/20 rounded-lg transition-all"
            title="Ver detalhes"
          >
            <Eye className="w-4 h-4 text-[#3FA7FF]" />
          </button>
          <button
            onClick={() => onDelete(sale.id)}
            className="opacity-0 group-hover:opacity-100 p-2 hover:bg-[#FB3640]/20 rounded-lg transition-all"
            title="Excluir venda"
          >
            <Trash2 className="w-4 h-4 text-[#FB3640]" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 bg-[#071A13] rounded-lg p-3 border border-[#19352D]">
          <div className="flex items-center gap-1.5 mb-1">
            <DollarSign className="w-4 h-4 text-[#2ECC71]" />
            <span className="text-xs font-semibold text-[#A8B0AD] uppercase">Valor da Venda</span>
          </div>
          <p className="text-2xl font-bold text-[#2ECC71]">{formatCurrency(sale.sale_value)}</p>
        </div>

        {sale.insurance_value && sale.insurance_value > 0 && (
          <div className="bg-[#071A13] rounded-lg p-2 border border-[#19352D]">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Shield className="w-3.5 h-3.5 text-[#3FA7FF]" />
              <span className="text-xs font-semibold text-[#A8B0AD]">Seguro</span>
            </div>
            <p className="text-base font-bold text-[#DADADA]">{formatCurrency(sale.insurance_value)}</p>
          </div>
        )}

        {sale.client_phone && (
          <div className="bg-[#071A13] rounded-lg p-2 border border-[#19352D]">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Phone className="w-3.5 h-3.5 text-[#F5A524]" />
              <span className="text-xs font-semibold text-[#A8B0AD]">Telefone</span>
            </div>
            <p className="text-xs font-semibold text-[#DADADA]">{sale.client_phone}</p>
          </div>
        )}

        {(sale.origin_city || sale.destination_city) && (
          <div className="col-span-2 bg-[#071A13] rounded-lg p-2 border border-[#19352D]">
            <div className="flex items-center gap-1.5 mb-1">
              <MapPin className="w-3.5 h-3.5 text-[#FB3640]" />
              <span className="text-xs font-semibold text-[#A8B0AD]">Rota</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#DADADA]">{sale.origin_city || "N/A"}</span>
              <span className="text-[#A8B0AD]">→</span>
              <span className="text-sm font-semibold text-[#DADADA]">{sale.destination_city || "N/A"}</span>
            </div>
          </div>
        )}

        {sale.ag_sis && (
          <div className="col-span-2 flex items-center justify-center">
            {sale.ag_sis === "OK" ? (
              <div className="px-4 py-2 bg-[#2ECC71]/20 border border-[#2ECC71]/30 rounded-full">
                <span className="text-sm font-bold text-[#2ECC71]">✓ AGSIS OK</span>
              </div>
            ) : (
              <div className="px-4 py-2 bg-[#FB3640]/20 border border-[#FB3640]/30 rounded-full">
                <span className="text-sm font-bold text-[#FB3640]">✗ AGSIS NOK</span>
              </div>
            )}
          </div>
        )}
      </div>

      {sale.observations && (
        <div className="mt-3 pt-3 border-t border-[#19352D]">
          <p className="text-xs text-[#A8B0AD] italic">{sale.observations}</p>
        </div>
      )}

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
              <button
                onClick={() => setShowDetails(false)}
                className="p-2 hover:bg-[#19352D] rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-[#A8B0AD]" />
              </button>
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
    </div>
  );
}
