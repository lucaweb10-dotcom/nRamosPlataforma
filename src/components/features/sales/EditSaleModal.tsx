"use client";

import { X, Calendar, User, DollarSign, MapPin, Shield, Phone, FileText, UserCog } from "lucide-react";

type EditSaleModalProps = {
  isOpen: boolean;
  onClose: () => void;
  formData: {
    client_name: string;
    client_phone: string;
    sale_value: string;
    insurance_value: string;
    origin_city: string;
    destination_city: string;
    sale_date: string;
    move_date: string;
    observations: string;
    seller_id?: string;
  };
  onFormChange: (field: string, value: string) => void;
  onSave: () => void;
  sellers?: Array<{ id: string; full_name: string }>;
  userRole?: string;
  currentSellerId?: string;
};

export default function EditSaleModal({ isOpen, onClose, formData, onFormChange, onSave, sellers = [], userRole, currentSellerId }: EditSaleModalProps) {
  if (!isOpen) return null;
  
  const canChangeSeller = userRole === "ADMIN";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-2xl border-2 border-[#19352D] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-[#0E1F18] to-[#071A13] border-b-2 border-[#19352D] p-6 flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#DADADA] mb-2">Editar Venda</h2>
            <p className="text-sm text-[#A8B0AD]">Atualize as informações da venda</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#19352D] rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-[#A8B0AD]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Vendedor - Apenas ADMIN pode alterar */}
          {canChangeSeller && sellers.length > 0 && (
            <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
              <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
                <UserCog className="w-4 h-4 text-[#FB3640]" />
                Vendedor
                <span className="text-[10px] bg-[#FB3640]/20 text-[#FB3640] px-2 py-0.5 rounded-full ml-auto">Apenas Admin</span>
              </h3>
              <div>
                <label className="block text-xs text-[#A8B0AD] mb-1">Vendedor Responsável</label>
                <select
                  value={formData.seller_id || currentSellerId}
                  onChange={(e) => onFormChange('seller_id', e.target.value)}
                  className="w-full px-3 py-2 bg-[#0E1F18] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640]"
                >
                  {sellers.map((seller) => (
                    <option key={seller.id} value={seller.id}>
                      {seller.full_name}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-[#A8B0AD] mt-1">⚠️ Alterar o vendedor transferirá a comissão</p>
              </div>
            </div>
          )}

          {/* Cliente */}
          <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
            <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-[#FB3640]" />
              Cliente
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[#A8B0AD] mb-1">Nome do Cliente</label>
                <input
                  type="text"
                  value={formData.client_name}
                  onChange={(e) => onFormChange('client_name', e.target.value)}
                  className="w-full px-3 py-2 bg-[#0E1F18] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A8B0AD] mb-1">Telefone</label>
                <input
                  type="text"
                  value={formData.client_phone}
                  onChange={(e) => onFormChange('client_phone', e.target.value)}
                  className="w-full px-3 py-2 bg-[#0E1F18] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640]"
                />
              </div>
            </div>
          </div>

          {/* Valores */}
          <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
            <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#2ECC71]" />
              Valores
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#A8B0AD] mb-1">Valor da Venda</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.sale_value}
                  onChange={(e) => onFormChange('sale_value', e.target.value)}
                  className="w-full px-3 py-2 bg-[#0E1F18] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A8B0AD] mb-1">Seguro</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.insurance_value}
                  onChange={(e) => onFormChange('insurance_value', e.target.value)}
                  className="w-full px-3 py-2 bg-[#0E1F18] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640]"
                />
              </div>
            </div>
          </div>

          {/* Rota */}
          <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
            <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FB3640]" />
              Rota
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#A8B0AD] mb-1">Origem</label>
                <input
                  type="text"
                  value={formData.origin_city}
                  onChange={(e) => onFormChange('origin_city', e.target.value)}
                  className="w-full px-3 py-2 bg-[#0E1F18] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A8B0AD] mb-1">Destino</label>
                <input
                  type="text"
                  value={formData.destination_city}
                  onChange={(e) => onFormChange('destination_city', e.target.value)}
                  className="w-full px-3 py-2 bg-[#0E1F18] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640]"
                />
              </div>
            </div>
          </div>

          {/* Datas */}
          <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
            <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#FB3640]" />
              Datas
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#A8B0AD] mb-1">Data da Venda</label>
                <input
                  type="date"
                  value={formData.sale_date}
                  onChange={(e) => onFormChange('sale_date', e.target.value)}
                  className="w-full px-3 py-2 bg-[#0E1F18] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A8B0AD] mb-1">Data de Operação</label>
                <input
                  type="date"
                  value={formData.move_date}
                  onChange={(e) => onFormChange('move_date', e.target.value)}
                  className="w-full px-3 py-2 bg-[#0E1F18] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640]"
                />
              </div>
            </div>
          </div>

          {/* Observações */}
          <div className="bg-[#071A13] rounded-xl border border-[#19352D] p-4">
            <h3 className="text-sm font-bold text-[#DADADA] uppercase mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#FB3640]" />
              Observações
            </h3>
            <textarea
              value={formData.observations}
              onChange={(e) => onFormChange('observations', e.target.value)}
              rows={4}
              className="w-full px-3 py-2 bg-[#0E1F18] border-2 border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:outline-none focus:border-[#FB3640] resize-none"
              placeholder="Informações adicionais..."
            />
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gradient-to-r from-[#0E1F18] to-[#071A13] border-t-2 border-[#19352D] p-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-[#071A13] border-2 border-[#19352D] rounded-lg text-[#A8B0AD] text-sm font-semibold hover:border-[#A8B0AD] transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={onSave}
            className="flex-1 px-4 py-2 bg-gradient-to-r from-[#FB3640] to-[#FB3640]/80 rounded-lg text-white text-sm font-bold hover:from-[#FB3640]/90 hover:to-[#FB3640]/70 transition-all shadow-lg hover:shadow-xl"
          >
            Salvar Alterações
          </button>
        </div>
      </div>
    </div>
  );
}
