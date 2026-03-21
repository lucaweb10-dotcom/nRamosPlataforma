"use client";

import { useState, useEffect } from "react";
import { X, Lock } from "lucide-react";
import type { Sale, MoveType, SaleStatus } from "@/types";
import type { UserRole } from "@/lib/permissions/roleGuards";
import { isOperationalReadOnly } from "@/lib/permissions/roleGuards";

interface SimpleSaleFormProps {
  onSubmit: (data: Partial<Sale>) => void;
  onCancel: () => void;
  initialData?: Partial<Sale>;
  isLoading?: boolean;
  userRole?: UserRole;
  userId?: string;
}

export default function SimpleSaleForm({
  onSubmit,
  onCancel,
  initialData,
  isLoading = false,
  userRole = "VENDEDOR",
  userId,
}: SimpleSaleFormProps) {
  const isReadOnly = isOperationalReadOnly(userRole);
  const [formData, setFormData] = useState<Partial<Sale>>({
    title: "",
    move_type: "RESIDENCIAL",
    status: "ORCAMENTO",
    has_elevator_origin: false,
    has_elevator_destination: false,
    ...initialData,
  });

  // Update form data when initialData changes (for editing)
  useEffect(() => {
    console.log("[SimpleSaleForm] initialData changed:", initialData);
    console.log("[SimpleSaleForm] client_name:", initialData?.client_name);
    console.log("[SimpleSaleForm] client_cpf_cnpj:", initialData?.client_cpf_cnpj);
    console.log("[SimpleSaleForm] origin_city:", initialData?.origin_city);
    
    if (initialData && Object.keys(initialData).length > 0) {
      const newFormData = {
        title: initialData.title || "",
        move_type: (initialData.move_type || "RESIDENCIAL") as MoveType,
        status: (initialData.status || "ORCAMENTO") as SaleStatus,
        has_elevator_origin: initialData.has_elevator_origin || false,
        has_elevator_destination: initialData.has_elevator_destination || false,
        client_name: initialData.client_name || "",
        client_cpf_cnpj: initialData.client_cpf_cnpj || "",
        client_phone: initialData.client_phone || "",
        client_email: initialData.client_email || "",
        origin_address: initialData.origin_address || "",
        origin_city: initialData.origin_city || "",
        origin_state: initialData.origin_state || "",
        destination_address: initialData.destination_address || "",
        destination_city: initialData.destination_city || "",
        destination_state: initialData.destination_state || "",
        sale_value: initialData.sale_value || 0,
        final_value: initialData.final_value || 0,
        move_date: initialData.move_date || "",
        ...initialData,
      };
      console.log("[SimpleSaleForm] Setting formData to:", newFormData);
      console.log("[SimpleSaleForm] newFormData.client_name:", newFormData.client_name);
      setFormData(newFormData);
    } else {
      setFormData({
        title: "",
        move_type: "RESIDENCIAL" as MoveType,
        status: "ORCAMENTO" as SaleStatus,
        has_elevator_origin: false,
        has_elevator_destination: false,
      });
      console.log("[SimpleSaleForm] formData reset to defaults");
    }
  }, [initialData?.id]);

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
    <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-[#DADADA]">
          {initialData ? "Editar Venda" : "Nova Venda"}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="p-2 hover:bg-[#19352D] rounded-lg transition-colors"
        >
          <X className="w-5 h-5 text-[#A8B0AD]" />
        </button>
      </div>

      {isReadOnly && initialData && (
        <div className="mb-6 bg-[#F5A524]/10 border border-[#F5A524]/20 rounded-lg p-4 flex items-start gap-3">
          <Lock className="w-5 h-5 text-[#F5A524] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-[#F5A524]">Acesso Restrito - Somente Leitura</p>
            <p className="text-xs text-[#A8B0AD] mt-1">
              Como VENDEDOR, você pode visualizar esta venda mas não pode editar campos operacionais. 
              Entre em contato com o Administrativo para alterações.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* LINHA 1: Cliente e Contato */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
              placeholder="Nome completo"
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
              placeholder="000.000.000-00"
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
        </div>

        {/* LINHA 2: Origem */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Endereço Origem *
            </label>
            <input
              type="text"
              required
              value={formData.origin_address || ""}
              onChange={(e) => updateField("origin_address", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Rua, número"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Cidade Origem *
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
              UF *
            </label>
            <input
              type="text"
              required
              maxLength={2}
              value={formData.origin_state || ""}
              onChange={(e) => updateField("origin_state", e.target.value.toUpperCase())}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="SP"
            />
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2 cursor-pointer pb-2">
              <input
                type="checkbox"
                checked={formData.has_elevator_origin || false}
                onChange={(e) => updateField("has_elevator_origin", e.target.checked)}
                className="w-4 h-4 rounded border-[#19352D] bg-[#071A13] text-[#FB3640] focus:ring-[#FB3640] focus:ring-offset-0"
              />
              <span className="text-sm text-[#DADADA]">Elevador</span>
            </label>
          </div>
        </div>

        {/* LINHA 3: Destino */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Endereço Destino *
            </label>
            <input
              type="text"
              required
              value={formData.destination_address || ""}
              onChange={(e) => updateField("destination_address", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="Rua, número"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Cidade Destino *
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
              UF *
            </label>
            <input
              type="text"
              required
              maxLength={2}
              value={formData.destination_state || ""}
              onChange={(e) => updateField("destination_state", e.target.value.toUpperCase())}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors"
              placeholder="RJ"
            />
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2 cursor-pointer pb-2">
              <input
                type="checkbox"
                checked={formData.has_elevator_destination || false}
                onChange={(e) => updateField("has_elevator_destination", e.target.checked)}
                className="w-4 h-4 rounded border-[#19352D] bg-[#071A13] text-[#FB3640] focus:ring-[#FB3640] focus:ring-offset-0"
              />
              <span className="text-sm text-[#DADADA]">Elevador</span>
            </label>
          </div>
        </div>

        {/* LINHA 4: Valores e Tipo */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Tipo *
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
              Valor Mudança *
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
              Data Mudança
            </label>
            <input
              type="date"
              value={formData.move_date || ""}
              onChange={(e) => updateField("move_date", e.target.value)}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2 flex items-center gap-2">
              Status *
              {isReadOnly && <Lock className="w-3 h-3 text-[#F5A524]" />}
            </label>
            <select
              required
              value={formData.status || "ORCAMENTO"}
              onChange={(e) => updateField("status", e.target.value as SaleStatus)}
              disabled={isReadOnly}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:outline-none focus:border-[#FB3640] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="ORCAMENTO">Orçamento</option>
              <option value="PENDENTE_OPERACAO">Pendente</option>
              <option value="EM_OPERACAO">Em Operação</option>
              <option value="CONCLUIDO">Concluído</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </div>
        </div>

        {/* LINHA 5: Observações */}
        <div>
          <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
            Observações
          </label>
          <textarea
            rows={2}
            value={formData.observations || ""}
            onChange={(e) => updateField("observations", e.target.value)}
            className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors resize-none"
            placeholder="Informações adicionais"
          />
        </div>

        {/* BOTÕES */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#19352D]">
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
    </div>
  );
}
