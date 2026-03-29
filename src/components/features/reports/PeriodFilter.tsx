"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";

export type PeriodType = "day" | "week" | "month" | "quarter" | "year" | "custom";

type PeriodFilterProps = {
  selectedPeriod: PeriodType;
  onPeriodChange: (period: PeriodType) => void;
  startDate?: string;
  endDate?: string;
  onDateChange?: (startDate: string, endDate: string) => void;
};

export default function PeriodFilter({
  selectedPeriod,
  onPeriodChange,
  startDate,
  endDate,
  onDateChange,
}: PeriodFilterProps) {
  const [showCustomDates, setShowCustomDates] = useState(false);

  const periods = [
    { value: "day" as PeriodType, label: "Dia" },
    { value: "week" as PeriodType, label: "Semana" },
    { value: "month" as PeriodType, label: "Mês" },
    { value: "quarter" as PeriodType, label: "Trimestre" },
    { value: "year" as PeriodType, label: "Ano" },
    { value: "custom" as PeriodType, label: "Personalizado" },
  ];

  const handlePeriodClick = (period: PeriodType) => {
    onPeriodChange(period);
    if (period === "custom") {
      setShowCustomDates(true);
    } else {
      setShowCustomDates(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {periods.map((period) => (
          <button
            key={period.value}
            onClick={() => handlePeriodClick(period.value)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              selectedPeriod === period.value
                ? "bg-[#FB3640] text-white"
                : "bg-[#0E1F18] text-[#A8B0AD] hover:bg-[#19352D]"
            }`}
          >
            {period.label}
          </button>
        ))}
      </div>

      {/* CUSTOM DATE INPUTS */}
      {(selectedPeriod === "custom" || showCustomDates) && (
        <div className="bg-[#0E1F18] rounded-lg border-2 border-[#19352D] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-4 h-4 text-[#3FA7FF]" />
            <span className="text-sm font-semibold text-[#DADADA]">Período Personalizado</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#A8B0AD] mb-1.5">Data Inicial</label>
              <input
                type="date"
                value={startDate || ""}
                onChange={(e) => onDateChange?.(e.target.value, endDate || "")}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A8B0AD] mb-1.5">Data Final</label>
              <input
                type="date"
                value={endDate || ""}
                onChange={(e) => onDateChange?.(startDate || "", e.target.value)}
                className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-sm text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper function to get date range based on period type
export function getDateRange(period: PeriodType, customStart?: string, customEnd?: string): { startDate: Date; endDate: Date } {
  const now = new Date();
  let startDate = new Date();
  let endDate = new Date();

  switch (period) {
    case "day":
      // Hoje: 00:00:00 até 23:59:59
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      break;
      
    case "week":
      // Semana atual: domingo até sábado
      const dayOfWeek = now.getDay();
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek, 0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (6 - dayOfWeek), 23, 59, 59, 999);
      break;
      
    case "month":
      // Mês atual: primeiro dia até último dia
      startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      break;
      
    case "quarter":
      // Trimestre atual
      const currentQuarter = Math.floor(now.getMonth() / 3);
      const quarterStartMonth = currentQuarter * 3;
      startDate = new Date(now.getFullYear(), quarterStartMonth, 1, 0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), quarterStartMonth + 3, 0, 23, 59, 59, 999);
      break;
      
    case "year":
      // Ano atual: 1º de janeiro até 31 de dezembro
      startDate = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
      break;
      
    case "custom":
      // Período personalizado
      if (customStart && customEnd) {
        startDate = new Date(customStart + "T00:00:00");
        endDate = new Date(customEnd + "T23:59:59");
      } else {
        // Fallback: mês atual
        startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      }
      break;
      
    default:
      // Fallback: mês atual
      startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  }

  return { startDate, endDate };
}
