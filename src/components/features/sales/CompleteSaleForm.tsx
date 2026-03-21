"use client";

import { useState } from "react";
import { User, MapPin, Package, DollarSign, Calendar, FileText } from "lucide-react";
import type { Sale, MoveType, PaymentStatus } from "@/types";

interface CompleteSaleFormProps {
  onSubmit: (data: Partial<Sale>) => void;
  onCancel: () => void;
  initialData?: Partial<Sale>;
  isLoading?: boolean;
}

export default function CompleteSaleForm({
  onSubmit,
  onCancel,
  initialData,
  isLoading = false,
}: CompleteSaleFormProps) {
  const [formData, setFormData] = useState<Partial<Sale>>({
    title: "",
    move_type: "RESIDENCIAL",
    status: "ORCAMENTO",
    payment_status: "PENDENTE",
    installments: 1,
    has_elevator_origin: false,
    has_elevator_destination: false,
    ...initialData,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const updateField = (field: keyof Sale, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const formatCPFCNPJ = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 11) {
      return numbers
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    } else {
      return numbers
        .replace(/(\d{2})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1/$2")
        .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
    }
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 10) {
      return numbers
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{4})(\d{1,4})$/, "$1-$2");
    } else {
      return numbers
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{5})(\d{1,4})$/, "$1-$2");
    }
  };


  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* SEÇÃO 1: DADOS DO CLIENTE */}
      <section className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#19352D] rounded-lg">
            <User className="w-5 h-5 text-[#FB3640]" />
          </div>
          <h3 className="text-lg font-semibold text-[#DADADA]">Dados do Cliente</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Nome do Cliente *
            </label>
            <input
              type="text"
              required
              value={formData.client_name || ""}
              onChange={(e) => updateField("client_name", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Nome completo ou razão social"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              CPF/CNPJ
            </label>
            <input
              type="text"
              maxLength={18}
              value={formData.client_cpf_cnpj || ""}
              onChange={(e) => {
                const formatted = formatCPFCNPJ(e.target.value);
                updateField("client_cpf_cnpj", formatted);
              }}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="000.000.000-00 ou 00.000.000/0000-00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Telefone *
            </label>
            <input
              type="tel"
              required
              maxLength={15}
              value={formData.client_phone || ""}
              onChange={(e) => {
                const formatted = formatPhone(e.target.value);
                updateField("client_phone", formatted);
              }}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="(00) 00000-0000"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              E-mail
            </label>
            <input
              type="email"
              maxLength={100}
              value={formData.client_email || ""}
              onChange={(e) => updateField("client_email", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="cliente@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Endereço Completo
            </label>
            <input
              type="text"
              value={formData.client_address || ""}
              onChange={(e) => updateField("client_address", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Rua, número, bairro, cidade"
            />
          </div>
        </div>
      </section>

      {/* SEÇÃO 2: ORIGEM */}
      <section className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#19352D] rounded-lg">
            <MapPin className="w-5 h-5 text-[#2ECC71]" />
          </div>
          <h3 className="text-lg font-semibold text-[#DADADA]">Endereço de Origem</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Endereço *
            </label>
            <input
              type="text"
              required
              value={formData.origin_address || ""}
              onChange={(e) => updateField("origin_address", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Rua, Avenida, etc"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Complemento
            </label>
            <input
              type="text"
              value={formData.origin_complement || ""}
              onChange={(e) => updateField("origin_complement", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Apto, Bloco, etc"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Bairro
            </label>
            <input
              type="text"
              value={formData.origin_neighborhood || ""}
              onChange={(e) => updateField("origin_neighborhood", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Bairro"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Cidade *
            </label>
            <input
              type="text"
              required
              value={formData.origin_city || ""}
              onChange={(e) => updateField("origin_city", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Cidade"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Estado *
            </label>
            <input
              type="text"
              required
              maxLength={2}
              value={formData.origin_state || ""}
              onChange={(e) => updateField("origin_state", e.target.value.toUpperCase())}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="UF"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Andar
            </label>
            <input
              type="number"
              min="0"
              value={formData.floor_origin || ""}
              onChange={(e) => updateField("floor_origin", parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="0"
            />
          </div>

          <div className="flex items-center pt-7">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.has_elevator_origin || false}
                onChange={(e) => updateField("has_elevator_origin", e.target.checked)}
                className="w-4 h-4 rounded border-[#19352D] bg-[#071A13] text-[#FB3640] focus:ring-[#FB3640] focus:ring-offset-0"
              />
              <span className="text-sm text-[#DADADA]">Tem elevador</span>
            </label>
          </div>
        </div>
      </section>

      {/* SEÇÃO 3: DESTINO */}
      <section className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#19352D] rounded-lg">
            <MapPin className="w-5 h-5 text-[#3FA7FF]" />
          </div>
          <h3 className="text-lg font-semibold text-[#DADADA]">Endereço de Destino</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Endereço *
            </label>
            <input
              type="text"
              required
              value={formData.destination_address || ""}
              onChange={(e) => updateField("destination_address", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Rua, Avenida, etc"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Complemento
            </label>
            <input
              type="text"
              value={formData.destination_complement || ""}
              onChange={(e) => updateField("destination_complement", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Apto, Bloco, etc"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Bairro
            </label>
            <input
              type="text"
              value={formData.destination_neighborhood || ""}
              onChange={(e) => updateField("destination_neighborhood", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Bairro"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Cidade *
            </label>
            <input
              type="text"
              required
              value={formData.destination_city || ""}
              onChange={(e) => updateField("destination_city", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Cidade"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Estado *
            </label>
            <input
              type="text"
              required
              maxLength={2}
              value={formData.destination_state || ""}
              onChange={(e) => updateField("destination_state", e.target.value.toUpperCase())}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="UF"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Andar
            </label>
            <input
              type="number"
              min="0"
              value={formData.floor_destination || ""}
              onChange={(e) => updateField("floor_destination", parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="0"
            />
          </div>

          <div className="flex items-center pt-7">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.has_elevator_destination || false}
                onChange={(e) => updateField("has_elevator_destination", e.target.checked)}
                className="w-4 h-4 rounded border-[#19352D] bg-[#071A13] text-[#FB3640] focus:ring-[#FB3640] focus:ring-offset-0"
              />
              <span className="text-sm text-[#DADADA]">Tem elevador</span>
            </label>
          </div>
        </div>
      </section>

      {/* SEÇÃO 4: DADOS DA MUDANÇA */}
      <section className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#19352D] rounded-lg">
            <Package className="w-5 h-5 text-[#F5A524]" />
          </div>
          <h3 className="text-lg font-semibold text-[#DADADA]">Dados da Mudança</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Tipo de Mudança *
            </label>
            <select
              required
              value={formData.move_type || "RESIDENCIAL"}
              onChange={(e) => updateField("move_type", e.target.value as MoveType)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
            >
              <option value="RESIDENCIAL">Residencial</option>
              <option value="COMERCIAL">Comercial</option>
              <option value="INTERESTADUAL">Interestadual</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Volume (m³)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.volume_m3 || ""}
              onChange={(e) => updateField("volume_m3", parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Peso (kg)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.weight_kg || ""}
              onChange={(e) => updateField("weight_kg", parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Quantidade de Itens
            </label>
            <input
              type="number"
              min="0"
              value={formData.items_quantity || ""}
              onChange={(e) => updateField("items_quantity", parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="0"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Itens Especiais
            </label>
            <input
              type="text"
              value={formData.special_items || ""}
              onChange={(e) => updateField("special_items", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Piano, obras de arte, etc"
            />
          </div>
        </div>
      </section>

      {/* SEÇÃO 5: VALORES */}
      <section className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#19352D] rounded-lg">
            <DollarSign className="w-5 h-5 text-[#2ECC71]" />
          </div>
          <h3 className="text-lg font-semibold text-[#DADADA]">Valores</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Valor da Mudança *
            </label>
            <input
              type="number"
              required
              step="0.01"
              min="0"
              value={formData.sale_value || ""}
              onChange={(e) => updateField("sale_value", parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Seguro
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.insurance_value || ""}
              onChange={(e) => updateField("insurance_value", parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Frete
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.freight_value || ""}
              onChange={(e) => updateField("freight_value", parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Serviços Adicionais
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.additional_services_value || ""}
              onChange={(e) => updateField("additional_services_value", parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Desconto
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.discount_value || ""}
              onChange={(e) => updateField("discount_value", parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Custo Estimado
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.estimated_cost || ""}
              onChange={(e) => updateField("estimated_cost", parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              % Comissão
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={formData.commission_percentage || ""}
              onChange={(e) => updateField("commission_percentage", parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="0.00"
            />
          </div>

          <div className="md:col-span-2 bg-[#071A13] rounded-lg p-4 border border-[#19352D]">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#A8B0AD]">Valor Final (calculado automaticamente)</span>
              <span className="text-xl font-bold text-[#2ECC71]">
                R$ {(
                  (formData.sale_value || 0) +
                  (formData.insurance_value || 0) +
                  (formData.freight_value || 0) +
                  (formData.additional_services_value || 0) -
                  (formData.discount_value || 0)
                ).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO 6: PAGAMENTO */}
      <section className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#19352D] rounded-lg">
            <DollarSign className="w-5 h-5 text-[#3FA7FF]" />
          </div>
          <h3 className="text-lg font-semibold text-[#DADADA]">Pagamento</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Forma de Pagamento
            </label>
            <select
              value={formData.payment_method || ""}
              onChange={(e) => updateField("payment_method", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
            >
              <option value="">Selecione</option>
              <option value="DINHEIRO">Dinheiro</option>
              <option value="PIX">PIX</option>
              <option value="CARTAO_CREDITO">Cartão de Crédito</option>
              <option value="CARTAO_DEBITO">Cartão de Débito</option>
              <option value="BOLETO">Boleto</option>
              <option value="TRANSFERENCIA">Transferência</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Status do Pagamento
            </label>
            <select
              value={formData.payment_status || "PENDENTE"}
              onChange={(e) => updateField("payment_status", e.target.value as PaymentStatus)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
            >
              <option value="PENDENTE">Pendente</option>
              <option value="PARCIAL">Parcial</option>
              <option value="PAGO">Pago</option>
              <option value="ATRASADO">Atrasado</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Parcelas
            </label>
            <input
              type="number"
              min="1"
              value={formData.installments || 1}
              onChange={(e) => updateField("installments", parseInt(e.target.value) || 1)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Data do Pagamento
            </label>
            <input
              type="date"
              value={formData.payment_date || ""}
              onChange={(e) => updateField("payment_date", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
            />
          </div>
        </div>
      </section>

      {/* SEÇÃO 7: DATAS E STATUS */}
      <section className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#19352D] rounded-lg">
            <Calendar className="w-5 h-5 text-[#F5A524]" />
          </div>
          <h3 className="text-lg font-semibold text-[#DADADA]">Datas e Status</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Data da Mudança
            </label>
            <input
              type="date"
              value={formData.move_date || ""}
              onChange={(e) => updateField("move_date", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Previsão de Entrega
            </label>
            <input
              type="date"
              value={formData.estimated_delivery_date || ""}
              onChange={(e) => updateField("estimated_delivery_date", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Status *
            </label>
            <select
              required
              value={formData.status || "ORCAMENTO"}
              onChange={(e) => updateField("status", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
            >
              <option value="ORCAMENTO">Orçamento</option>
              <option value="PENDENTE_OPERACAO">Pendente Operação</option>
              <option value="EM_OPERACAO">Em Operação</option>
              <option value="CONCLUIDO">Concluído</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Título/Identificação *
            </label>
            <input
              type="text"
              required
              value={formData.title || ""}
              onChange={(e) => updateField("title", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Ex: Mudança João Silva"
            />
          </div>
        </div>
      </section>

      {/* SEÇÃO 8: OBSERVAÇÕES */}
      <section className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#19352D] rounded-lg">
            <FileText className="w-5 h-5 text-[#A8B0AD]" />
          </div>
          <h3 className="text-lg font-semibold text-[#DADADA]">Observações</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Observações Gerais
            </label>
            <textarea
              rows={3}
              value={formData.observations || ""}
              onChange={(e) => updateField("observations", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors resize-none"
              placeholder="Informações adicionais sobre a mudança"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Notas Internas (não visível para o cliente)
            </label>
            <textarea
              rows={2}
              value={formData.internal_notes || ""}
              onChange={(e) => updateField("internal_notes", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors resize-none"
              placeholder="Anotações internas da equipe"
            />
          </div>
        </div>
      </section>

      {/* BOTÕES DE AÇÃO */}
      <div className="flex items-center justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="px-6 py-2 border border-[#19352D] text-[#DADADA] rounded-lg font-medium hover:border-[#19352D]/60 transition-colors disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-2 bg-[#FB3640] text-white rounded-lg font-medium hover:bg-[#FB3640]/90 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Salvando...
            </>
          ) : (
            "Salvar Venda"
          )}
        </button>
      </div>
    </form>
  );
}
