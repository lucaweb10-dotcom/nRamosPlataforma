"use client";

import { useState } from "react";
import { Plus, DollarSign, User, MapPin, Calendar, Shield, Phone, FileText, Users, TrendingUp, Loader2 } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";
import type { Sale } from "@/types";

type QuickSaleCardProps = {
  sellers: Array<{ id: string; full_name: string }>;
  onAddSale: (sale: Partial<Sale>) => Promise<void>;
  selectedDate: string;
  currentUserId: string;
  userRole?: string;
};

export default function QuickSaleCard({ sellers, onAddSale, selectedDate, currentUserId, userRole }: QuickSaleCardProps) {
  const toast = useToast();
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
    sale_source: "",
    custom_source: "",
    is_budget: true,
  });
  const [dateToDefine, setDateToDefine] = useState(false);

  const handleSubmit = async () => {
    if (!formData.seller_id || !formData.client_name || !formData.sale_value) {
      toast.error("Campos obrigatórios", "Preencha pelo menos: Vendedor, Cliente e Valor da Venda");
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
      move_date: dateToDefine ? undefined : (formData.move_date || undefined),
      observations: formData.observations || undefined,
      title: `Venda - ${formData.client_name}`,
      status: formData.is_budget ? "ORCAMENTO" : "APROVADO",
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
      sale_source: "",
      custom_source: "",
      is_budget: true,
    });
    setDateToDefine(false);

    setIsExpanded(false);
    setIsSubmitting(false);
  };

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="w-full bg-gradient-to-br from-[#0E1F18] to-[#071A13] border-2 border-[#FB3640]/30 hover:border-[#FB3640] rounded-xl p-3 transition-all duration-300 hover:shadow-lg hover:shadow-[#FB3640]/20 group"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#FB3640]/10 border border-[#FB3640]/30 rounded-lg group-hover:bg-[#FB3640]/20 group-hover:scale-105 transition-all">
            <Plus className="w-4 h-4 text-[#FB3640]" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="text-sm font-bold text-[#DADADA] group-hover:text-white transition-colors">Nova Venda</h3>
            <p className="text-xs text-[#A8B0AD] group-hover:text-[#DADADA] transition-colors">Registrar venda rápida</p>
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
            {userRole === "VENDEDOR" && (
              <span className="text-[10px] font-normal text-[#A8B0AD] normal-case">(Você)</span>
            )}
          </label>
          <select
            value={formData.seller_id}
            onChange={(e) => setFormData({ ...formData, seller_id: e.target.value })}
            disabled={userRole === "VENDEDOR"}
            className={`w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none transition-colors text-sm ${
              userRole === "VENDEDOR"
                ? "opacity-60 cursor-not-allowed"
                : "focus:border-[#FB3640]"
            }`}
            title={userRole === "VENDEDOR" ? "Vendedores não podem alterar o vendedor da venda" : "Selecione o vendedor"}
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

        <div className="md:col-span-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#A8B0AD] uppercase mb-2">
            <TrendingUp className="w-4 h-4" />
            Fonte da Venda
          </label>
          <select
            value={formData.sale_source}
            onChange={(e) => {
              setFormData({ ...formData, sale_source: e.target.value, custom_source: "" });
            }}
            className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors text-sm"
          >
            <option value="">Selecione a fonte...</option>
            <option value="Lead">Lead</option>
            <option value="Instagram">Instagram</option>
            <option value="Facebook">Facebook</option>
            <option value="Google">Google</option>
            <option value="Indicação">Indicação</option>
            <option value="Cliente Recorrente">Já é Cliente</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Site">Site</option>
            <option value="Telefone">Telefone</option>
            <option value="Email">Email</option>
            <option value="Outros">Outros</option>
          </select>
          {formData.sale_source === "Outros" && (
            <input
              type="text"
              value={formData.custom_source}
              onChange={(e) => setFormData({ ...formData, custom_source: e.target.value })}
              placeholder="Especifique a fonte..."
              maxLength={100}
              className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors text-sm mt-2"
            />
          )}
        </div>

        {/* Orçamento ou Aprovado */}
        <div className="md:col-span-2">
          <label className="flex items-center gap-2 mb-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_budget}
              onChange={(e) => setFormData({ ...formData, is_budget: e.target.checked })}
              className="w-4 h-4 rounded border-2 border-[#19352D] bg-[#071A13] text-[#FB3640] focus:ring-2 focus:ring-[#FB3640] focus:ring-offset-0 cursor-pointer"
            />
            <FileText className="w-4 h-4 text-[#A8B0AD]" />
            <span className="text-xs font-semibold text-[#A8B0AD] uppercase">É orçamento?</span>
          </label>
          <p className="text-[10px] text-[#A8B0AD]">Desmarque para lançar direto como venda aprovada.</p>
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
            disabled={dateToDefine}
            className="w-full px-3 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <label className="flex items-center gap-2 mt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={dateToDefine}
              onChange={(e) => {
                setDateToDefine(e.target.checked);
                if (e.target.checked) {
                  setFormData({ ...formData, move_date: "" });
                }
              }}
              className="w-4 h-4 rounded border-2 border-[#19352D] bg-[#071A13] text-[#FB3640] focus:ring-2 focus:ring-[#FB3640] focus:ring-offset-0 cursor-pointer"
            />
            <span className="text-xs text-[#A8B0AD]">Data a definir (não aparecerá em operações)</span>
          </label>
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
