"use client";

import { useState, useMemo } from "react";
import { Calendar, ChevronLeft, ChevronRight, Truck, Users, MapPin, CheckCircle2, Circle } from "lucide-react";
import type { SaleOperation, Sale } from "@/types";

type OperationWithSale = SaleOperation & {
  sale?: Sale & {
    seller?: { id: string; full_name: string };
  };
};

interface DashboardOperationsCalendarProps {
  operations: OperationWithSale[];
}

export default function DashboardOperationsCalendar({ operations }: DashboardOperationsCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay();

  const monthName = currentDate.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

  const operationsByDate = useMemo(() => {
    const map = new Map<string, OperationWithSale[]>();
    operations.forEach((op) => {
      if (op.scheduled_date) {
        const dateKey = new Date(op.scheduled_date).toISOString().split("T")[0];
        if (!map.has(dateKey)) {
          map.set(dateKey, []);
        }
        map.get(dateKey)!.push(op);
      }
    });
    return map;
  }, [operations]);

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getDayOperations = (day: number) => {
    const dateKey = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day
    ).toISOString().split("T")[0];
    return operationsByDate.get(dateKey) || [];
  };

  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  const getSellerName = (sale?: any) => {
    if (!sale?.seller) return "N/A";
    return sale.seller.full_name || "N/A";
  };

  return (
    <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#19352D] rounded-lg">
            <Calendar className="w-5 h-5 text-[#FB3640]" />
          </div>
          <h2 className="text-lg font-semibold text-[#DADADA] capitalize">{monthName}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={previousMonth}
            className="p-2 hover:bg-[#19352D] rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-[#A8B0AD]" />
          </button>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-[#19352D] rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-[#A8B0AD]" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => (
          <div key={day} className="text-center text-sm font-medium text-[#A8B0AD] py-2">
            {day}
          </div>
        ))}

        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div key={`empty-${i}`} className="aspect-square" />
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dayOps = getDayOperations(day);
          const today = isToday(day);

          return (
            <div
              key={day}
              className={`aspect-square border rounded-lg p-2 ${
                today
                  ? "border-[#FB3640] bg-[#FB3640]/5"
                  : "border-[#19352D] hover:border-[#19352D]/60"
              } transition-colors`}
            >
              <div className="flex flex-col h-full">
                <span
                  className={`text-sm font-medium mb-1 ${
                    today ? "text-[#FB3640]" : "text-[#DADADA]"
                  }`}
                >
                  {day}
                </span>
                <div className="flex-1 overflow-y-auto space-y-1">
                  {dayOps.slice(0, 3).map((op) => {
                    const allDone = op.packing_done && op.disassembly_done && op.delivery_done;
                    return (
                      <div
                        key={op.id}
                        className={`text-xs p-1 rounded ${
                          allDone ? "bg-[#2ECC71]/10 text-[#2ECC71]" : "bg-[#19352D] text-[#A8B0AD]"
                        }`}
                        title={op.sale?.title || "Operação"}
                      >
                        <div className="flex items-center gap-1 truncate">
                          {allDone ? (
                            <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
                          ) : (
                            <Circle className="w-3 h-3 flex-shrink-0" />
                          )}
                          <span className="truncate">{op.sale?.title || "Sem título"}</span>
                        </div>
                      </div>
                    );
                  })}
                  {dayOps.length > 3 && (
                    <div className="text-xs text-[#A8B0AD] text-center">
                      +{dayOps.length - 3}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 pt-6 border-t border-[#19352D]">
        <h3 className="text-sm font-semibold text-[#DADADA] mb-4">Próximas Operações</h3>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {operations
            .filter((op) => op.scheduled_date && new Date(op.scheduled_date) >= new Date())
            .slice(0, 5)
            .map((op) => {
              const allDone = op.packing_done && op.disassembly_done && op.delivery_done;
              return (
                <div
                  key={op.id}
                  className="flex items-start gap-3 p-3 bg-[#071A13] rounded-lg border border-[#19352D]"
                >
                  <div className={`p-2 rounded-lg ${allDone ? "bg-[#2ECC71]/10" : "bg-[#19352D]"}`}>
                    {allDone ? (
                      <CheckCircle2 className="w-4 h-4 text-[#2ECC71]" />
                    ) : (
                      <Calendar className="w-4 h-4 text-[#FB3640]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-[#DADADA] truncate">
                      {op.sale?.title || "Sem título"}
                    </h4>
                    <div className="flex items-center gap-4 mt-1 text-xs text-[#A8B0AD]">
                      <span>
                        {new Date(op.scheduled_date!).toLocaleDateString("pt-BR")}
                      </span>
                      {op.team && (
                        <div className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          <span>{op.team.name}</span>
                        </div>
                      )}
                      {op.vehicle && (
                        <div className="flex items-center gap-1">
                          <Truck className="w-3 h-3" />
                          <span>{op.vehicle.plate}</span>
                        </div>
                      )}
                    </div>
                    {op.sale?.origin_city && op.sale?.destination_city && (
                      <div className="flex items-center gap-1 mt-1 text-xs text-[#A8B0AD]">
                        <MapPin className="w-3 h-3" />
                        <span>
                          {op.sale.origin_city} → {op.sale.destination_city}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          {operations.filter((op) => op.scheduled_date && new Date(op.scheduled_date) >= new Date()).length === 0 && (
            <p className="text-sm text-[#A8B0AD] text-center py-4">
              Nenhuma operação agendada
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
