"use client";

import { useState, useEffect } from "react";
import { Users, Download, Loader2, Trophy } from "lucide-react";
import { getSalesAction } from "@/actions/sales";
import type { Sale } from "@/types";

export default function SalesBySellerReport() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const { data, error } = await getSalesAction();
    if (!error && data) {
      setSales(data.filter(s => s.status !== "CANCELADO"));
    }
    setIsLoading(false);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const sellerStats = sales
    .filter(s => s.seller_id)
    .reduce((acc, sale) => {
      const sellerId = sale.seller_id;
      if (!acc[sellerId]) {
        const profile = Array.isArray(sale.profiles) ? sale.profiles[0] : sale.profiles;
        acc[sellerId] = {
          seller_id: sellerId,
          seller_name: profile?.full_name || "Vendedor",
          total_sales: 0,
          total_value: 0,
          total_insurance: 0,
        };
      }
      acc[sellerId].total_sales += 1;
      acc[sellerId].total_value += (sale.sale_value || 0);
      acc[sellerId].total_insurance += (sale.insurance_value || 0);
      return acc;
    }, {} as Record<string, { seller_id: string; seller_name: string; total_sales: number; total_value: number; total_insurance: number }>);

  const sellers = Object.values(sellerStats)
    .sort((a, b) => b.total_value - a.total_value);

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
          <h2 className="text-xl font-bold text-[#DADADA]">Vendas por Vendedor</h2>
          <p className="text-sm text-[#A8B0AD]">Performance individual de cada vendedor</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#FB3640] hover:bg-[#FB3640]/90 rounded-lg text-white text-sm font-semibold transition-all">
          <Download className="w-4 h-4" />
          Exportar PDF
        </button>
      </div>

      {/* SELLERS TABLE */}
      <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] overflow-hidden">
        <div className="p-6 border-b border-[#19352D]">
          <h3 className="text-base font-bold text-[#DADADA]">Ranking de Vendedores</h3>
        </div>
        
        {sellers.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-12 h-12 text-[#A8B0AD] opacity-30 mx-auto mb-4" />
            <p className="text-[#A8B0AD]">Nenhum vendedor com vendas no período</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#071A13]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Posição
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Vendedor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Vendas
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Receita Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Seguros
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#A8B0AD] uppercase tracking-wider">
                    Ticket Médio
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#19352D]">
                {sellers.map((seller, index) => {
                  const avgTicket = seller.total_sales > 0 ? seller.total_value / seller.total_sales : 0;
                  const isTop3 = index < 3;
                  
                  return (
                    <tr key={seller.seller_id} className={`hover:bg-[#0E1F18]/50 transition-colors ${isTop3 ? 'bg-[#F5A524]/5' : ''}`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {index === 0 && <Trophy className="w-4 h-4 text-[#FFD700]" />}
                          {index === 1 && <Trophy className="w-4 h-4 text-[#C0C0C0]" />}
                          {index === 2 && <Trophy className="w-4 h-4 text-[#CD7F32]" />}
                          <span className={`text-sm font-bold ${isTop3 ? 'text-[#F5A524]' : 'text-[#A8B0AD]'}`}>
                            #{index + 1}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-semibold text-[#DADADA]">{seller.seller_name}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-semibold text-[#3FA7FF]">{seller.total_sales}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-semibold text-[#2ECC71]">
                          {formatCurrency(seller.total_value)}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-[#A8B0AD]">
                          {formatCurrency(seller.total_insurance)}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-[#A8B0AD]">
                          {formatCurrency(avgTicket)}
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
