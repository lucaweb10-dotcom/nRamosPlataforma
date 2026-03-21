"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { MapPin, Calendar, Phone, Package, TrendingUp, Edit2, GripVertical } from "lucide-react";
import type { Sale } from "@/types";

interface SaleKanbanCardProps {
  sale: Sale;
  onEdit: (sale: Sale) => void;
}

export function SaleKanbanCard({ sale, onEdit }: SaleKanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: sale.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const saleValue = sale.final_value || sale.sale_value || 0;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-[#0E1F18] rounded-lg border border-[#19352D] p-4 hover:border-[#FB3640]/30 transition-all ${
        isDragging ? "shadow-2xl shadow-[#FB3640]/20 scale-105" : ""
      }`}
    >
      {/* Drag Handle */}
      <div className="flex items-start gap-3">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-[#A8B0AD] hover:text-[#DADADA] transition-colors mt-1"
        >
          <GripVertical className="w-5 h-5" />
        </button>

        <div className="flex-1 min-w-0 space-y-3">
          {/* Client Name */}
          <h3 className="text-sm font-semibold text-[#DADADA] truncate">
            {sale.client_name || sale.title || "Cliente não informado"}
          </h3>

          {/* Route */}
          <div className="flex items-center gap-2 text-xs text-[#A8B0AD]">
            <MapPin className="w-3 h-3 text-[#FB3640] flex-shrink-0" />
            <span className="truncate">
              {sale.origin_city}/{sale.origin_state} → {sale.destination_city}/{sale.destination_state}
            </span>
          </div>

          {/* Quick Info */}
          <div className="flex items-center gap-3 flex-wrap text-xs text-[#A8B0AD]">
            {sale.move_type && (
              <span className="flex items-center gap-1">
                <Package className="w-3 h-3" />
                {sale.move_type}
              </span>
            )}
            {sale.move_date && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#F5A524]" />
                <span className="text-[#F5A524] font-semibold">Previsão:</span>
                {new Date(sale.move_date + "T00:00:00").toLocaleDateString("pt-BR")}
              </span>
            )}
          </div>

          {/* Value */}
          <div className="flex items-center justify-between pt-2 border-t border-[#19352D]">
            <div className="text-sm font-bold text-[#2ECC71] flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              {saleValue.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </div>
            <button
              onClick={() => onEdit(sale)}
              className="flex items-center gap-1 px-2 py-1 bg-[#FB3640] text-white rounded text-xs font-medium hover:bg-[#FB3640]/90 transition-colors"
            >
              <Edit2 className="w-3 h-3" />
              Editar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
