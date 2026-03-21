"use client";

import { useState } from "react";
import { Plus, DollarSign, User, MapPin, Calendar, Shield, Phone, FileText } from "lucide-react";
import type { Sale } from "@/types";

type QuickSaleCardProps = {
  sellers: Array<{ id: string; full_name: string }>;
  onAddSale: (sale: Partial<Sale>) => Promise<void>;
  selectedDate: string;
  currentUserId: string;
};

export default function QuickSaleCard({ sellers, onAddSale, selectedDate, currentUserId }: QuickSaleCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    seller_id: currentUserId,
    client_name: "",
    sale_value: "",
    insurance_value: "",
    origin_city: "",
    destination_city: "",
    client_phone: "",
    sale_date: selectedDate,
    move_date: "",
    observations: "",
  });

  const handleSubmit = async () => {
    if (!formData.seller_id || !formData.client_name || !formData.sale_value) {
      alert("Preencha pelo menos: Vendedor, Cliente e Valor da Venda");
      return;
    }

    setIsSubmitting(true);

    const saleData: Partial<Sale> = {
      seller_id: formData.seller_id,
      client_name: formData.client_name,
      sale_value: parseFloat(formData.sale_value),
      insurance_value: formData.insurance_value ? parseFloat(formData.insurance_value) : undefined,
      origin_city: formData.origin_city || undefined,
      destination_city: formData.destination_city || undefined,
      client_phone: formData.client_phone || undefined,
      sale_date: formData.sale_date || undefined,
      move_date: formData.move_date || undefined,
      observations: formData.observations || undefined,
      title: `Venda - ${formData.client_name}`,
      status: "PENDENTE_OPERACAO",
    };

    await onAddSale(saleData);

    setFormData({
      seller_id: currentUserId,
      client_name: "",
      sale_value: "",
      insurance_value: "",
      origin_city: "",
      destination_city: "",
      client_phone: "",
      sale_date: selectedDate,
      move_date: "",
      observations: "",
    });

    setIsExpanded(false);
    setIsSubmitting(false);
  };

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="w-full bg-gradient-to-br from-[#FB3640] to-[#FB3640]/80 hover:from-[#FB3640]/90 hover:to-[#FB3640]/70 rounded-xl p-4 transition-all duration-300 shadow-lg hover:shadow-2xl group"
      >
        <div className="flex items-center justify-center gap-2">
          <div className="p-2 bg-white/20 rounded-full group-hover:scale-110 transition-transform">
            <Plus className="w-5 h-5 text-white" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-bold text-white">Registrar Nova Venda</h3>
            <p className="text-xs text-white/80 mt-0.5">Clique para adicionar uma venda rápida</p>
          </div>
        </div>
      </button>
    );
  }

  return (
    <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-4 shadow-2xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-bold text-[#DADADA]">Nova Venda</h3>
        </div>
        <button
          onClick={() => setIsExpanded(false)}
          className="text-[#A8B0AD] hover:text-[#DADADA] transition-colors"
        >
          ✕
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="md:col-span-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#A8B0AD] uppercase mb-2">
            <User className="w-4 h-4" />
            Vendedor *
          </label>
          <select
            value={formData.seller_id}
            onChange={(e) => setFormData({ ...formData, seller_id: e.target.value })}
            className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors text-sm"
          >
            <option value="">Selecione o vendedor...</option>
            {sellers.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.full_name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#A8B0AD] uppercase mb-2">
            <User className="w-4 h-4" />
            Nome do Cliente *
          </label>
          <input
            type="text"
            value={formData.client_name}
            onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
            placeholder="Digite o nome completo do cliente"
            maxLength={100}
            className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors text-sm"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#A8B0AD] uppercase mb-2">
            <DollarSign className="w-4 h-4" />
            Valor da Venda *
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A8B0AD] text-sm">R$</span>
            <input
              type="number"
              step="0.01"
              value={formData.sale_value}
              onChange={(e) => setFormData({ ...formData, sale_value: e.target.value })}
              placeholder="0,00"
              className="w-full pl-10 pr-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors text-sm font-semibold"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#A8B0AD] uppercase mb-2">
            <Shield className="w-4 h-4" />
            Seguro
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A8B0AD] text-sm">R$</span>
            <input
              type="number"
              step="0.01"
              value={formData.insurance_value}
              onChange={(e) => setFormData({ ...formData, insurance_value: e.target.value })}
              placeholder="0,00"
              className="w-full pl-10 pr-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors text-sm"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#A8B0AD] uppercase mb-2">
            <MapPin className="w-4 h-4" />
            Origem
          </label>
          <input
            type="text"
            value={formData.origin_city}
            onChange={(e) => setFormData({ ...formData, origin_city: e.target.value })}
            placeholder="Cidade de origem"
            maxLength={100}
            className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors text-sm"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#A8B0AD] uppercase mb-2">
            <MapPin className="w-4 h-4" />
            Destino
          </label>
          <input
            type="text"
            value={formData.destination_city}
            onChange={(e) => setFormData({ ...formData, destination_city: e.target.value })}
            placeholder="Cidade de destino"
            maxLength={100}
            className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors text-sm"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#A8B0AD] uppercase mb-2">
            <Phone className="w-4 h-4" />
            Telefone
          </label>
          <input
            type="text"
            value={formData.client_phone}
            onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
            placeholder="(00) 00000-0000"
            maxLength={20}
            className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors text-sm"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#A8B0AD] uppercase mb-2">
            <Calendar className="w-4 h-4" />
            Data da Venda
          </label>
          <input
            type="date"
            value={formData.sale_date}
            onChange={(e) => setFormData({ ...formData, sale_date: e.target.value })}
            className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors text-sm"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#A8B0AD] uppercase mb-2">
            <Calendar className="w-4 h-4" />
            Data Prevista de Operação
          </label>
          <input
            type="date"
            value={formData.move_date}
            onChange={(e) => setFormData({ ...formData, move_date: e.target.value })}
            className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors text-sm"
          />
        </div>

        <div className="md:col-span-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#A8B0AD] uppercase mb-2">
            <FileText className="w-4 h-4" />
            Observações
          </label>
          <textarea
            value={formData.observations}
            onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
            placeholder="Informações adicionais sobre a venda..."
            rows={3}
            maxLength={500}
            className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors text-sm resize-none"
          />
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        <button
          onClick={() => setIsExpanded(false)}
          className="flex-1 px-4 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#A8B0AD] text-sm font-semibold hover:border-[#A8B0AD] transition-colors"
        >
          Cancelar
        </button>
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="flex-1 px-4 py-2 bg-gradient-to-r from-[#FB3640] to-[#FB3640]/80 rounded-lg text-white text-sm font-bold hover:from-[#FB3640]/90 hover:to-[#FB3640]/70 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
        >
          {isSubmitting ? "Salvando..." : "Registrar Venda"}
        </button>
      </div>
    </div>
  );
}
