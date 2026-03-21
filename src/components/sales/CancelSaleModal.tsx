"use client";

import { useState } from "react";
import { X, AlertTriangle } from "lucide-react";

type CancelSaleModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  saleTitle: string;
  isLoading?: boolean;
};

export default function CancelSaleModal({
  isOpen,
  onClose,
  onConfirm,
  saleTitle,
  isLoading = false,
}: CancelSaleModalProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!reason.trim()) {
      setError("O motivo do cancelamento é obrigatório");
      return;
    }

    if (reason.trim().length < 10) {
      setError("O motivo deve ter pelo menos 10 caracteres");
      return;
    }

    onConfirm(reason.trim());
  };

  const handleClose = () => {
    if (!isLoading) {
      setReason("");
      setError("");
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0E1F18] border border-white/10 rounded-2xl shadow-2xl max-w-lg w-full animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-status-error/10 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-status-error" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#DADADA]">Cancelar Venda</h2>
              <p className="text-xs text-[#A8B0AD] mt-0.5">
                {saleTitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-[#A8B0AD]" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
              Motivo do Cancelamento *
            </label>
            <textarea
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError("");
              }}
              disabled={isLoading}
              rows={4}
              className="w-full px-3 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors resize-none disabled:opacity-50"
              placeholder="Descreva o motivo do cancelamento (mínimo 10 caracteres)"
              required
            />
            {error && (
              <p className="mt-2 text-xs text-status-error flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                {error}
              </p>
            )}
            <p className="mt-2 text-xs text-[#A8B0AD]">
              Este motivo será registrado no diário de bordo da venda e não poderá ser alterado.
            </p>
          </div>

          {/* Alert */}
          <div className="bg-status-error/10 border border-status-error/20 rounded-lg p-4">
            <p className="text-xs text-[#DADADA] leading-relaxed">
              <strong className="font-semibold">Atenção:</strong> Esta ação é irreversível. 
              A venda será marcada como CANCELADA e os pontos do vendedor serão automaticamente 
              descontados do placar de gamificação.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="px-6 py-2 border border-[#19352D] text-[#DADADA] rounded-lg font-medium hover:border-[#19352D]/60 transition-colors disabled:opacity-50"
            >
              Voltar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2 bg-status-error text-white rounded-lg font-medium hover:bg-status-error/90 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Cancelando...
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4" />
                  Confirmar Cancelamento
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
