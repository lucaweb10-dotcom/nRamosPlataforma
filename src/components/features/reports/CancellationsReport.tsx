"use client";

import { useState, useEffect } from "react";
import { XCircle, Download, Loader2, AlertTriangle, Eye, X, MapPin, Calendar as CalendarIcon, DollarSign, Package, User } from "lucide-react";
import { getSalesAction } from "@/actions/sales";
import type { Sale } from "@/types";
import PeriodFilter, { PeriodType, getDateRange } from "./PeriodFilter";

export default function CancellationsReport() {
  const [allSales, setAllSales] = useState<Sale[]>([]);
  const [filteredSales, setFilteredSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState<PeriodType>("month");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterSalesByPeriod();
  }, [period, startDate, endDate, allSales]);

  const loadData = async () => {
    setIsLoading(true);
    const { data, error } = await getSalesAction();
    if (!error && data) {
      setAllSales(data.filter(s => s.status === "CANCELADO"));
    }
    setIsLoading(false);
  };

  const filterSalesByPeriod = () => {
    const { startDate: rangeStart, endDate: rangeEnd } = getDateRange(period, startDate, endDate);
    
    const filtered = allSales.filter(sale => {
      const saleDate = new Date(sale.sale_date || sale.created_at);
      return saleDate >= rangeStart && saleDate <= rangeEnd;
    });
    
    setFilteredSales(filtered);
  };

  const handleDateChange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const totalCancelled = filteredSales.length;
  const totalLostRevenue = filteredSales.reduce((sum, sale) => sum + (sale.sale_value || 0), 0);
  const averageCancelledValue = totalCancelled > 0 ? totalLostRevenue / totalCancelled : 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-[#FB3640] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#DADADA]">Relatório de Cancelamentos</h2>
          <p className="text-sm text-[#A8B0AD]">Análise de vendas canceladas</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#FB3640] hover:bg-[#FB3640]/90 rounded-lg text-white text-sm font-semibold transition-all">
          <Download className="w-4 h-4" />
          Exportar PDF
        </button>
      </div>

      {/* PERIOD FILTER */}
      <PeriodFilter
        selectedPeriod={period}
        onPeriodChange={setPeriod}
        startDate={startDate}
        endDate={endDate}
        onDateChange={handleDateChange}
      />

      {/* METRICS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-[#FB3640]/10 to-[#FB3640]/5 rounded-xl border-2 border-[#FB3640]/30 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#FB3640]/20 rounded-lg">
              <XCircle className="w-5 h-5 text-[#FB3640]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Total Cancelado</p>
          </div>
          <p className="text-3xl font-black text-[#DADADA]">{totalCancelled}</p>
        </div>

        <div className="bg-gradient-to-br from-[#FB3640]/10 to-[#FB3640]/5 rounded-xl border-2 border-[#FB3640]/30 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#FB3640]/20 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-[#FB3640]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Receita Perdida</p>
          </div>
          <p className="text-3xl font-black text-[#DADADA]">{formatCurrency(totalLostRevenue)}</p>
        </div>

        <div className="bg-gradient-to-br from-[#FB3640]/10 to-[#FB3640]/5 rounded-xl border-2 border-[#FB3640]/30 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#FB3640]/20 rounded-lg">
              <XCircle className="w-5 h-5 text-[#FB3640]" />
            </div>
            <p className="text-xs text-[#A8B0AD] font-semibold uppercase">Valor Médio</p>
          </div>
          <p className="text-3xl font-black text-[#DADADA]">{formatCurrency(averageCancelledValue)}</p>
        </div>
      </div>

      {/* CANCELLED SALES TABLE */}
      <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] overflow-hidden">
        <div className="p-6 border-b border-[#19352D]">
          <h3 className="text-base font-bold text-[#DADADA]">Vendas Canceladas</h3>
        </div>
        
        {totalCancelled === 0 ? (
          <div className="p-12 text-center">
            <XCircle className="w-12 h-12 text-[#A8B0AD] opacity-30 mx-auto mb-4" />
            <p className="text-[#A8B0AD]">Nenhuma venda cancelada no período</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#071A13]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Rota
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Vendedor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Valor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Data
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19352D]">
                {filteredSales.map((sale) => {
                  const profile = Array.isArray(sale.profiles) ? sale.profiles[0] : sale.profiles;
                  return (
                    <tr key={sale.id} className="hover:bg-[#0E1F18]/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-semibold text-[#DADADA]">{sale.client_name || "N/A"}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-[#A8B0AD]">
                          {sale.origin_city} → {sale.destination_city}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-[#A8B0AD]">{profile?.full_name || "N/A"}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-semibold text-[#FB3640]">
                          {formatCurrency(sale.sale_value || 0)}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-[#A8B0AD]">
                          {formatDate(sale.created_at)}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => setSelectedSale(sale)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-[#3FA7FF]/10 hover:bg-[#3FA7FF]/20 border border-[#3FA7FF]/30 rounded-lg text-[#3FA7FF] text-xs font-semibold transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Ver Detalhes
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL DE DETALHES DA VENDA CANCELADA */}
      {selectedSale && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* HEADER */}
            <div className="sticky top-0 bg-[#0E1F18] border-b-2 border-[#19352D] p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#FB3640]/10 rounded-lg">
                  <XCircle className="w-6 h-6 text-[#FB3640]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#DADADA]">Detalhes da Venda Cancelada</h3>
                  <p className="text-sm text-[#A8B0AD]">{selectedSale.title || "Venda"}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedSale(null)}
                className="p-2 hover:bg-[#19352D] rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-[#A8B0AD]" />
              </button>
            </div>

            {/* CONTENT */}
            <div className="p-6 space-y-6">
              {/* MOTIVO DO CANCELAMENTO */}
              {selectedSale.cancellation_reason && (
                <div className="bg-[#FB3640]/10 border-2 border-[#FB3640]/30 rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-5 h-5 text-[#FB3640]" />
                    <h4 className="text-base font-bold text-[#DADADA]">Motivo do Cancelamento</h4>
                  </div>
                  <p className="text-sm text-[#DADADA] leading-relaxed">{selectedSale.cancellation_reason}</p>
                </div>
              )}

              {/* INFORMAÇÕES DO CLIENTE */}
              <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-5">
                <h4 className="text-base font-bold text-[#DADADA] mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-[#3FA7FF]" />
                  Informações do Cliente
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Nome</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{selectedSale.client_name || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Telefone</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{selectedSale.client_phone || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Email</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{selectedSale.client_email || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">CPF/CNPJ</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{selectedSale.client_cpf_cnpj || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* ROTA E ENDEREÇOS */}
              <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-5">
                <h4 className="text-base font-bold text-[#DADADA] mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#2ECC71]" />
                  Rota e Endereços
                </h4>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Origem</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{selectedSale.origin_address || "N/A"}</p>
                    <p className="text-xs text-[#A8B0AD] mt-1">{selectedSale.origin_city} - {selectedSale.origin_state}</p>
                  </div>
                  <div className="border-t border-[#19352D] pt-4">
                    <p className="text-xs text-[#A8B0AD] mb-1">Destino</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{selectedSale.destination_address || "N/A"}</p>
                    <p className="text-xs text-[#A8B0AD] mt-1">{selectedSale.destination_city} - {selectedSale.destination_state}</p>
                  </div>
                </div>
              </div>

              {/* VALORES */}
              <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-5">
                <h4 className="text-base font-bold text-[#DADADA] mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-[#F5A524]" />
                  Valores
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Valor da Venda</p>
                    <p className="text-lg font-bold text-[#FB3640]">{formatCurrency(selectedSale.sale_value || 0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Seguro</p>
                    <p className="text-lg font-bold text-[#DADADA]">{formatCurrency(selectedSale.insurance_value || 0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Custo Estimado</p>
                    <p className="text-lg font-bold text-[#DADADA]">{formatCurrency(selectedSale.estimated_cost || 0)}</p>
                  </div>
                </div>
              </div>

              {/* DETALHES DA MUDANÇA */}
              <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-5">
                <h4 className="text-base font-bold text-[#DADADA] mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#3FA7FF]" />
                  Detalhes da Mudança
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Tipo de Mudança</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{selectedSale.move_type || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Volume (m³)</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{selectedSale.volume_m3 || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Peso (kg)</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{selectedSale.weight_kg || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Elevador Origem</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{selectedSale.has_elevator_origin ? "Sim" : "Não"}</p>
                  </div>
                </div>
              </div>

              {/* DATAS */}
              <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-5">
                <h4 className="text-base font-bold text-[#DADADA] mb-4 flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-[#2ECC71]" />
                  Datas
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Data da Venda</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{selectedSale.sale_date ? formatDate(selectedSale.sale_date) : "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Data da Mudança</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{selectedSale.move_date ? formatDate(selectedSale.move_date) : "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Data de Criação</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{formatDate(selectedSale.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A8B0AD] mb-1">Entrega Estimada</p>
                    <p className="text-sm font-semibold text-[#DADADA]">{selectedSale.estimated_delivery_date ? formatDate(selectedSale.estimated_delivery_date) : "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* VENDEDOR */}
              <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-5">
                <h4 className="text-base font-bold text-[#DADADA] mb-4">Vendedor Responsável</h4>
                <div>
                  <p className="text-sm font-semibold text-[#DADADA]">
                    {(() => {
                      const profile = Array.isArray(selectedSale.profiles) ? selectedSale.profiles[0] : selectedSale.profiles;
                      return profile?.full_name || "N/A";
                    })()}
                  </p>
                </div>
              </div>

              {/* OBSERVAÇÕES */}
              {selectedSale.observations && (
                <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-5">
                  <h4 className="text-base font-bold text-[#DADADA] mb-3">Observações</h4>
                  <p className="text-sm text-[#A8B0AD] leading-relaxed whitespace-pre-wrap">{selectedSale.observations}</p>
                </div>
              )}
            </div>

            {/* FOOTER */}
            <div className="sticky bottom-0 bg-[#0E1F18] border-t-2 border-[#19352D] p-6">
              <button
                onClick={() => setSelectedSale(null)}
                className="w-full px-6 py-3 bg-[#FB3640] hover:bg-[#FB3640]/90 rounded-lg text-white font-semibold transition-all"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
