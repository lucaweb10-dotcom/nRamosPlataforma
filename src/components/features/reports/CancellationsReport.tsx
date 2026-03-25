"use client";

import { useState, useEffect } from "react";
import { XCircle, Download, Loader2, AlertTriangle } from "lucide-react";
import { getSalesAction } from "@/actions/sales";
import type { Sale } from "@/types";

export default function CancellationsReport() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const { data, error } = await getSalesAction();
    if (!error && data) {
      setSales(data.filter(s => s.status === "CANCELADO"));
    }
    setIsLoading(false);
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

  const totalCancelled = sales.length;
  const totalLostRevenue = sales.reduce((sum, sale) => sum + (sale.sale_value || 0), 0);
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
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19352D]">
                {sales.map((sale) => {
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
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
