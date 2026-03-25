"use client";

import { useState, useEffect } from "react";
import { TrendingUp, Target, Award, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { getSalesAction } from "@/actions/sales";
import type { Sale } from "@/types";

type MonthlyMetricsCardProps = {
  // No props needed - component is now independent
};

export default function MonthlyMetricsCard({}: MonthlyMetricsCardProps) {
  const [allSales, setAllSales] = useState<Sale[]>([]);
  const [cardMonth, setCardMonth] = useState<string>(new Date().toISOString().slice(0, 7));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSales();
  }, []);

  const loadSales = async () => {
    setIsLoading(true);
    const { data } = await getSalesAction();
    if (data) {
      setAllSales(data);
    }
    setIsLoading(false);
  };

  const changeCardMonth = (months: number) => {
    const currentDate = new Date(cardMonth + "-01T00:00:00");
    currentDate.setMonth(currentDate.getMonth() + months);
    setCardMonth(currentDate.toISOString().slice(0, 7));
  };

  const handleCardMonthSelect = (month: string) => {
    setCardMonth(month);
  };

  const monthlySales = allSales.filter((sale) => {
    const dateToUse = sale.sale_date || sale.created_at;
    if (!dateToUse) return false;
    const saleMonth = dateToUse.split("T")[0].slice(0, 7);
    // Excluir orçamentos e cancelados - somar apenas vendas confirmadas
    return saleMonth === cardMonth && sale.status !== "CANCELADO" && sale.status !== "ORCAMENTO";
  });
  const monthlyTotal = monthlySales.reduce((sum, sale) => {
    const saleValue = sale.sale_value || 0;
    const insuranceValue = sale.insurance_value || 0;
    return sum + saleValue + insuranceValue;
  }, 0);
  const salesCount = monthlySales.length;
  const averageTicket = salesCount > 0 ? monthlyTotal / salesCount : 0;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatMonthName = (monthStr: string) => {
    const date = new Date(monthStr + "-01T00:00:00");
    return date.toLocaleDateString("pt-BR", { month: "long" });
  };

  const getYear = (monthStr: string) => {
    const date = new Date(monthStr + "-01T00:00:00");
    return date.getFullYear();
  };

  const topSellers = monthlySales.reduce((acc, sale) => {
    const sellerId = sale.seller_id;
    // Incluir qualquer vendedor com seller_id, independente do cargo
    if (sellerId && !acc[sellerId]) {
      const profile = Array.isArray(sale.profiles) ? sale.profiles[0] : sale.profiles;
      acc[sellerId] = {
        name: profile?.full_name || "Vendedor",
        total: 0,
        count: 0,
      };
    }
    if (sellerId) {
      const saleValue = sale.sale_value || 0;
      // Apenas valor da venda, sem seguros
      acc[sellerId].total += saleValue;
      acc[sellerId].count += 1;
    }
    return acc;
  }, {} as Record<string, { name: string; total: number; count: number }>);

  const topSellersArray = Object.values(topSellers)
    .sort((a, b) => b.total - a.total)
    .slice(0, 3);

  return (
    <div className="space-y-3">
      <div className="bg-gradient-to-br from-[#F5A524] via-[#F5A524] to-[#F5A524]/80 rounded-xl p-4 shadow-2xl overflow-hidden">
        <div className="flex flex-col items-center mb-3">
          {/* Ano acima do mês */}
          <div className="mb-1">
            <span className="text-xs sm:text-sm font-bold text-[#000F08]/60">
              {getYear(cardMonth)}
            </span>
          </div>

          {/* Navegação do mês */}
          <div className="flex items-center gap-1 sm:gap-2 w-full max-w-full px-1">
            <button
              onClick={() => changeCardMonth(-1)}
              className="p-1 sm:p-1.5 hover:bg-black/10 rounded-lg transition-colors flex-shrink-0"
              aria-label="Mês anterior"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-[#000F08]" />
            </button>
            <div className="flex items-center gap-1 sm:gap-1.5 flex-1 justify-center min-w-0">
              <span className="text-xs sm:text-sm md:text-base font-bold text-[#000F08] uppercase">
                {formatMonthName(cardMonth)}
              </span>
              {/* Input oculto para manter funcionalidade de seleção */}
              <input
                type="month"
                value={cardMonth}
                onChange={(e) => handleCardMonthSelect(e.target.value)}
                className="absolute opacity-0 pointer-events-none"
                aria-hidden="true"
              />
            </div>
            <button
              onClick={() => changeCardMonth(1)}
              className="p-1 sm:p-1.5 hover:bg-black/10 rounded-lg transition-colors flex-shrink-0"
              aria-label="Próximo mês"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-[#000F08]" />
            </button>
          </div>
        </div>

        <div className="mb-2 text-center">
          <p className="text-[10px] sm:text-xs font-semibold text-[#000F08]/70 uppercase tracking-wide">
            Acumulado do Mês
          </p>
          <p className="text-2xl sm:text-3xl font-black text-[#000F08] mt-0.5">
            {formatCurrency(monthlyTotal)}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 mt-3 pt-3 border-t border-[#000F08]/20">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-[#000F08]/70" />
            <span className="text-xs sm:text-sm font-semibold text-[#000F08]">
              {salesCount} vendas
            </span>
          </div>
          <div className="hidden sm:block w-px h-4 bg-[#000F08]/20" />
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#000F08]/70" />
            <span className="text-xs sm:text-sm font-semibold text-[#000F08]">
              Ticket: {formatCurrency(averageTicket)}
            </span>
          </div>
        </div>
      </div>

      {topSellersArray.length > 0 && (
        <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-4 h-4 text-[#FB3640]" />
            <div className="flex-1">
              <h3 className="text-base font-bold text-[#DADADA]">Top Vendedores</h3>
              <p className="text-[10px] text-[#A8B0AD]">Apenas valor de vendas</p>
            </div>
          </div>
          <div className="space-y-2">
            {topSellersArray.map((seller, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 bg-[#071A13] rounded-lg border border-[#19352D]"
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                      index === 0
                        ? "bg-gradient-to-br from-[#F5A524] to-[#F5A524]/60 text-[#000F08]"
                        : index === 1
                        ? "bg-gradient-to-br from-[#A8B0AD] to-[#A8B0AD]/60 text-[#000F08]"
                        : "bg-gradient-to-br from-[#FB3640]/40 to-[#FB3640]/20 text-[#FB3640]"
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-semibold text-[#DADADA] truncate">{seller.name}</p>
                    <p className="text-[10px] sm:text-xs text-[#A8B0AD]">{seller.count} vendas</p>
                  </div>
                </div>
                <p className="text-sm sm:text-lg font-bold text-[#2ECC71] flex-shrink-0">
                  {formatCurrency(seller.total)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
