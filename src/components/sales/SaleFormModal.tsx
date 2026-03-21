"use client";

import { useState } from "react";
import { X } from "lucide-react";
import SaleFormFields from "./SaleFormFields";
import type { MoveType, SaleStatus } from "../../types";

type SaleFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
};

export default function SaleFormModal({ isOpen, onClose, onSubmit }: SaleFormModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    client_phone: "",
    sale_value: "",
    insurance_value: "",
    estimated_cost: "",
    move_type: "" as MoveType | "",
    status: "ORCAMENTO" as SaleStatus,
    origin_city: "",
    origin_state: "",
    destination_city: "",
    destination_state: "",
    move_date: "",
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit({
        title: formData.title,
        client_phone: formData.client_phone || null,
        sale_value: parseFloat(formData.sale_value),
        insurance_value: formData.insurance_value ? parseFloat(formData.insurance_value) : 0,
        estimated_cost: formData.estimated_cost ? parseFloat(formData.estimated_cost) : 0,
        move_type: formData.move_type || null,
        status: formData.status,
        origin_city: formData.origin_city || null,
        origin_state: formData.origin_state || null,
        destination_city: formData.destination_city || null,
        destination_state: formData.destination_state || null,
        move_date: formData.move_date || null,
      });

      setFormData({
        title: "",
        client_phone: "",
        sale_value: "",
        insurance_value: "",
        estimated_cost: "",
        move_type: "",
        status: "ORCAMENTO",
        origin_city: "",
        origin_state: "",
        destination_city: "",
        destination_state: "",
        move_date: "",
      });

      onClose();
    } catch (error) {
      console.error("Erro ao criar venda:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-lg bg-surface-card p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-2 text-text-secondary hover:bg-surface-soft hover:text-text-primary transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="mb-6 text-2xl font-bold text-text-primary">Lançar Nova Venda</h2>

        <form onSubmit={handleSubmit}>
          <SaleFormFields formData={formData} onChange={handleChange} disabled={loading} />

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-border-card bg-surface-soft px-6 py-2.5 font-medium text-text-primary hover:bg-surface-hover transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-brand px-6 py-2.5 font-semibold text-white hover:bg-brand-hover transition-colors disabled:opacity-50"
            >
              {loading ? "Salvando..." : "Salvar Venda"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
