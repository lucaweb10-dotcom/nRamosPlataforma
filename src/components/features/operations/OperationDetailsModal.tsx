"use client";

import { useState } from "react";
import { X, MapPin, Calendar, User, Package, DollarSign, Shield, Phone, FileText, Clock, Truck, Download } from "lucide-react";
import jsPDF from "jspdf";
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

  const handleStatusChange = async () => {
    if (selectedStatus === operation.status) return;
    
    setIsChangingStatus(true);
    await onStatusChange(operation.id, selectedStatus);
    setIsChangingStatus(false);
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPos = 15;

    // Helper function to draw a box
    const drawBox = (x: number, y: number, width: number, height: number, fillColor: number[]) => {
      doc.setFillColor(fillColor[0], fillColor[1], fillColor[2]);
      doc.rect(x, y, width, height, "F");
    };

    // Header with background
    drawBox(0, 0, pageWidth, 35, [251, 54, 64]); // Red header
    doc.setFontSize(24);
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text(operation.title, pageWidth / 2, 15, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`ID: ${operation.id.slice(0, 8)}`, pageWidth / 2, 23, { align: "center" });
    
    // Status badge
    const statusLabel = getStatusLabel(operation.status);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    const statusWidth = doc.getTextWidth(statusLabel) + 8;
    drawBox((pageWidth - statusWidth) / 2, 26, statusWidth, 6, [255, 255, 255]);
    doc.setTextColor(251, 54, 64);
    doc.text(statusLabel, pageWidth / 2, 30.5, { align: "center" });
    
    yPos = 45;

    // Client Information Box
    doc.setFillColor(245, 245, 245);
    doc.rect(15, yPos, pageWidth - 30, 25, "F");
    doc.setDrawColor(200, 200, 200);
    doc.rect(15, yPos, pageWidth - 30, 25, "S");
    
    doc.setFontSize(12);
    doc.setTextColor(251, 54, 64);
    doc.setFont("helvetica", "bold");
    doc.text("📦 INFORMAÇÕES DO CLIENTE", 20, yPos + 7);
    
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    doc.setFont("helvetica", "normal");
    doc.text(`Nome: ${operation.client_name || "N/A"}`, 20, yPos + 14);
    doc.text(`Telefone: ${operation.client_phone || "N/A"}`, 20, yPos + 20);
    
    yPos += 32;

    // Route Box
    doc.setFillColor(245, 250, 245);
    doc.rect(15, yPos, pageWidth - 30, 28, "F");
    doc.setDrawColor(200, 200, 200);
    doc.rect(15, yPos, pageWidth - 30, 28, "S");
    
    doc.setFontSize(12);
    doc.setTextColor(251, 54, 64);
    doc.setFont("helvetica", "bold");
    doc.text("ROTA", 20, yPos + 7);
    
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    doc.setFont("helvetica", "normal");
    
    // Origin
    doc.setTextColor(46, 204, 113);
    doc.setFont("helvetica", "bold");
    doc.text("Origem:", 20, yPos + 14);
    doc.setTextColor(50, 50, 50);
    doc.setFont("helvetica", "normal");
    doc.text(operation.origin_city || operation.origin_address || "N/A", 38, yPos + 14);
    
    // Destination
    doc.setTextColor(251, 54, 64);
    doc.setFont("helvetica", "bold");
    doc.text("Destino:", 20, yPos + 21);
    doc.setTextColor(50, 50, 50);
    doc.setFont("helvetica", "normal");
    doc.text(operation.destination_city || operation.destination_address || "N/A", 38, yPos + 21);
    
    yPos += 35;

    // Financial Box
    const financialHeight = operation.insurance_value ? 25 : 18;
    doc.setFillColor(250, 250, 245);
    doc.rect(15, yPos, pageWidth - 30, financialHeight, "F");
    doc.setDrawColor(200, 200, 200);
    doc.rect(15, yPos, pageWidth - 30, financialHeight, "S");
    
    doc.setFontSize(12);
    doc.setTextColor(251, 54, 64);
    doc.setFont("helvetica", "bold");
    doc.text("VALORES", 20, yPos + 7);
    
    doc.setFontSize(11);
    doc.setTextColor(46, 204, 113);
    doc.setFont("helvetica", "bold");
    doc.text(formatCurrency(operation.sale_value), 20, yPos + 14);
    
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.setFont("helvetica", "normal");
    doc.text("Valor da Venda", 20, yPos + 19);
    
    if (operation.insurance_value) {
      doc.setFontSize(10);
      doc.setTextColor(63, 167, 255);
      doc.setFont("helvetica", "bold");
      doc.text(formatCurrency(operation.insurance_value), pageWidth / 2 + 10, yPos + 14);
      
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.setFont("helvetica", "normal");
      doc.text("Seguro", pageWidth / 2 + 10, yPos + 19);
    }
    
    yPos += financialHeight + 7;

    // Dates Box
    const datesHeight = operation.move_date ? 25 : 18;
    doc.setFillColor(245, 248, 255);
    doc.rect(15, yPos, pageWidth - 30, datesHeight, "F");
    doc.setDrawColor(200, 200, 200);
    doc.rect(15, yPos, pageWidth - 30, datesHeight, "S");
    
    doc.setFontSize(12);
    doc.setTextColor(251, 54, 64);
    doc.setFont("helvetica", "bold");
    doc.text("DATAS", 20, yPos + 7);
    
    doc.setFontSize(9);
    doc.setTextColor(50, 50, 50);
    doc.setFont("helvetica", "normal");
    doc.text(`Criada em: ${formatDateTime(operation.created_at)}`, 20, yPos + 14);
    
    if (operation.move_date) {
      doc.setTextColor(245, 165, 36);
      doc.setFont("helvetica", "bold");
      doc.text(`Previsao de Operacao: ${formatDate(operation.move_date)}`, 20, yPos + 20);
    }
    
    yPos += datesHeight + 7;

    // Seller Box
    doc.setFillColor(255, 245, 245);
    doc.rect(15, yPos, pageWidth - 30, 15, "F");
    doc.setDrawColor(200, 200, 200);
    doc.rect(15, yPos, pageWidth - 30, 15, "S");
    
    doc.setFontSize(12);
    doc.setTextColor(251, 54, 64);
    doc.setFont("helvetica", "bold");
    doc.text("VENDEDOR", 20, yPos + 7);
    
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    doc.setFont("helvetica", "normal");
    doc.text(sellerName, 20, yPos + 12);
    
    yPos += 22;

    // Observations Box (if exists)
    if (operation.observations) {
      const splitObservations = doc.splitTextToSize(operation.observations, pageWidth - 50);
      const obsHeight = Math.max(20, splitObservations.length * 5 + 12);
      
      doc.setFillColor(250, 250, 250);
      doc.rect(15, yPos, pageWidth - 30, obsHeight, "F");
      doc.setDrawColor(200, 200, 200);
      doc.rect(15, yPos, pageWidth - 30, obsHeight, "S");
      
      doc.setFontSize(12);
      doc.setTextColor(251, 54, 64);
      doc.setFont("helvetica", "bold");
      doc.text("OBSERVACOES", 20, yPos + 7);
      
      doc.setFontSize(9);
      doc.setTextColor(50, 50, 50);
      doc.setFont("helvetica", "normal");
      doc.text(splitObservations, 20, yPos + 13);
    }

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.setFont("helvetica", "italic");
    doc.text(`Documento gerado em ${new Date().toLocaleString("pt-BR")}`, pageWidth / 2, pageHeight - 10, { align: "center" });

    // Save PDF
    const fileName = `Venda_${operation.client_name?.replace(/\s+/g, "_")}_${operation.id.slice(0, 8)}.pdf`;
    doc.save(fileName);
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
            </div>
          </div>

          {/* Route */}
          <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
            <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FB3640]" />
              Rota
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#2ECC71]/10 rounded-lg">
                  <MapPin className="w-4 h-4 text-[#2ECC71]" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-[#A8B0AD] mb-1">Origem</p>
                  <p className="text-sm font-semibold text-[#DADADA]">
                    {operation.origin_city || operation.origin_address || "N/A"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#FB3640]/10 rounded-lg">
                  <MapPin className="w-4 h-4 text-[#FB3640]" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-[#A8B0AD] mb-1">Destino</p>
                  <p className="text-sm font-semibold text-[#DADADA]">
                    {operation.destination_city || operation.destination_address || "N/A"}
                  </p>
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
              {operation.insurance_value && (
                <div>
                  <p className="text-xs text-[#A8B0AD] mb-1">Seguro</p>
                  <p className="text-lg font-bold text-[#3FA7FF]">{formatCurrency(operation.insurance_value)}</p>
                </div>
              )}
            </div>
          </div>

          {/* Dates */}
          <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
            <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#3FA7FF]" />
              Datas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-[#A8B0AD] mb-1">Criada em</p>
                <p className="text-sm font-semibold text-[#DADADA]">{formatDateTime(operation.created_at)}</p>
              </div>
              {operation.move_date && (
                <div>
                  <p className="text-xs text-[#A8B0AD] mb-1">Data Prevista de Operação</p>
                  <p className="text-sm font-semibold text-[#F5A524]">{formatDate(operation.move_date)}</p>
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
          {operation.observations && (
            <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
              <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#A8B0AD]" />
                Observações
              </h3>
              <p className="text-sm text-[#DADADA] whitespace-pre-wrap">{operation.observations}</p>
            </div>
          )}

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
                  <option value="PENDENTE_OPERACAO">Pendente</option>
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
