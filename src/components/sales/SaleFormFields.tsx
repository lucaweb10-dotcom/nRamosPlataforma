"use client";

import { MoveType, SaleStatus } from "../../types";

type SaleFormFieldsProps = {
  formData: {
    title: string;
    client_phone: string;
    sale_value: string;
    insurance_value: string;
    estimated_cost: string;
    move_type: MoveType | "";
    status: SaleStatus;
    origin_city: string;
    origin_state: string;
    destination_city: string;
    destination_state: string;
    move_date: string;
  };
  onChange: (field: string, value: string) => void;
  disabled?: boolean;
};

export default function SaleFormFields({ formData, onChange, disabled = false }: SaleFormFieldsProps) {
  const profit = formData.sale_value && formData.estimated_cost
    ? (Number(formData.sale_value) + Number(formData.insurance_value || 0) - Number(formData.estimated_cost)).toFixed(2)
    : "0.00";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-text-primary">
            Cliente <span className="text-status-error">*</span>
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => onChange("title", e.target.value)}
            disabled={disabled}
            className="w-full rounded-lg border border-border-card bg-surface-soft px-4 py-2.5 text-text-primary placeholder-text-secondary focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-50"
            placeholder="Nome do cliente"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-text-primary">Telefone</label>
          <input
            type="tel"
            value={formData.client_phone}
            onChange={(e) => onChange("client_phone", e.target.value)}
            disabled={disabled}
            className="w-full rounded-lg border border-border-card bg-surface-soft px-4 py-2.5 text-text-primary placeholder-text-secondary focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-50"
            placeholder="(00) 00000-0000"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-text-primary">
            Tipo de Mudança <span className="text-status-error">*</span>
          </label>
          <select
            value={formData.move_type}
            onChange={(e) => onChange("move_type", e.target.value)}
            disabled={disabled}
            className="w-full rounded-lg border border-border-card bg-surface-soft px-4 py-2.5 text-text-primary focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-50"
            required
          >
            <option value="">Selecione...</option>
            <option value="RESIDENCIAL">Residencial</option>
            <option value="COMERCIAL">Comercial</option>
            <option value="INTERESTADUAL">Interestadual</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-text-primary">
            Status <span className="text-status-error">*</span>
          </label>
          <select
            value={formData.status}
            onChange={(e) => onChange("status", e.target.value)}
            disabled={disabled}
            className="w-full rounded-lg border border-border-card bg-surface-soft px-4 py-2.5 text-text-primary focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-50"
            required
          >
            <option value="ORCAMENTO">Orçamento</option>
            <option value="PENDENTE_OPERACAO">Pendente Operação</option>
            <option value="EM_OPERACAO">Em Operação</option>
            <option value="CONCLUIDO">Concluído</option>
            <option value="CANCELADO">Cancelado</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-text-primary">
            Valor da Venda <span className="text-status-error">*</span>
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.sale_value}
            onChange={(e) => onChange("sale_value", e.target.value)}
            disabled={disabled}
            className="w-full rounded-lg border border-border-card bg-surface-soft px-4 py-2.5 text-text-primary placeholder-text-secondary focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-50"
            placeholder="0.00"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-text-primary">Seguro</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.insurance_value}
            onChange={(e) => onChange("insurance_value", e.target.value)}
            disabled={disabled}
            className="w-full rounded-lg border border-border-card bg-surface-soft px-4 py-2.5 text-text-primary placeholder-text-secondary focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-50"
            placeholder="0.00"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-text-primary">Custo Estimado</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.estimated_cost}
            onChange={(e) => onChange("estimated_cost", e.target.value)}
            disabled={disabled}
            className="w-full rounded-lg border border-border-card bg-surface-soft px-4 py-2.5 text-text-primary placeholder-text-secondary focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-50"
            placeholder="0.00"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-text-primary">Lucro (Calculado)</label>
          <input
            type="text"
            value={`R$ ${Number(profit).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`}
            disabled
            className="w-full rounded-lg border border-border-card bg-surface-soft px-4 py-2.5 text-text-primary font-semibold disabled:opacity-100"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-text-primary">Cidade Origem</label>
          <input
            type="text"
            value={formData.origin_city}
            onChange={(e) => onChange("origin_city", e.target.value)}
            disabled={disabled}
            className="w-full rounded-lg border border-border-card bg-surface-soft px-4 py-2.5 text-text-primary placeholder-text-secondary focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-50"
            placeholder="Ex: São Paulo"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-text-primary">Estado Origem</label>
          <input
            type="text"
            value={formData.origin_state}
            onChange={(e) => onChange("origin_state", e.target.value)}
            disabled={disabled}
            maxLength={2}
            className="w-full rounded-lg border border-border-card bg-surface-soft px-4 py-2.5 text-text-primary placeholder-text-secondary focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-50"
            placeholder="SP"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-text-primary">Cidade Destino</label>
          <input
            type="text"
            value={formData.destination_city}
            onChange={(e) => onChange("destination_city", e.target.value)}
            disabled={disabled}
            className="w-full rounded-lg border border-border-card bg-surface-soft px-4 py-2.5 text-text-primary placeholder-text-secondary focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-50"
            placeholder="Ex: Rio de Janeiro"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-text-primary">Estado Destino</label>
          <input
            type="text"
            value={formData.destination_state}
            onChange={(e) => onChange("destination_state", e.target.value)}
            disabled={disabled}
            maxLength={2}
            className="w-full rounded-lg border border-border-card bg-surface-soft px-4 py-2.5 text-text-primary placeholder-text-secondary focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-50"
            placeholder="RJ"
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-text-primary">Data da Mudança</label>
        <input
          type="date"
          value={formData.move_date}
          onChange={(e) => onChange("move_date", e.target.value)}
          disabled={disabled}
          className="w-full rounded-lg border border-border-card bg-surface-soft px-4 py-2.5 text-text-primary focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-50"
        />
      </div>
    </div>
  );
}
