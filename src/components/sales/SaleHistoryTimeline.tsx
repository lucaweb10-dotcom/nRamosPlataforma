"use client";

import { useState, useEffect } from "react";
import { Clock, User, MessageSquare, AlertCircle, Plus, Loader2 } from "lucide-react";
import { getSaleNotesAction, createSaleNoteAction } from "@/actions/saleNotes";
import type { SaleNote } from "@/types";
import type { UserRole } from "@/lib/permissions/roleGuards";

type SaleHistoryTimelineProps = {
  saleId: string;
  userRole: UserRole;
};

export default function SaleHistoryTimeline({ saleId, userRole }: SaleHistoryTimelineProps) {
  const [notes, setNotes] = useState<SaleNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const canAddNotes = ["ADMIN", "ADMINISTRATIVO"].includes(userRole);

  useEffect(() => {
    loadNotes();
  }, [saleId]);

  const loadNotes = async () => {
    setIsLoading(true);
    const { data, error } = await getSaleNotesAction(saleId);
    if (error) {
      setError(error);
    } else {
      setNotes(data);
    }
    setIsLoading(false);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newNote.trim()) return;

    setIsAdding(true);
    const { error } = await createSaleNoteAction(saleId, newNote);
    
    if (error) {
      alert("Erro ao adicionar nota: " + error);
    } else {
      setNewNote("");
      setShowAddForm(false);
      loadNotes();
    }
    
    setIsAdding(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isSystemNote = (note: string) => {
    return note.startsWith("[CANCELAMENTO]") || note.startsWith("[SISTEMA]");
  };

  if (isLoading) {
    return (
      <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 text-[#FB3640] animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#3FA7FF]/10 rounded-lg">
            <MessageSquare className="w-5 h-5 text-[#3FA7FF]" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#DADADA]">Diário de Bordo</h3>
            <p className="text-xs text-[#A8B0AD]">
              Histórico completo de eventos e observações
            </p>
          </div>
        </div>
        {canAddNotes && !showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#FB3640] text-white rounded-lg text-sm font-medium hover:bg-[#FB3640]/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Adicionar Nota
          </button>
        )}
      </div>

      {showAddForm && (
        <form onSubmit={handleAddNote} className="mb-6 bg-[#071A13] rounded-lg border border-[#19352D] p-4">
          <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
            Nova Observação
          </label>
          <textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            disabled={isAdding}
            rows={3}
            className="w-full px-3 py-2 bg-[#000F08] border border-[#19352D] rounded-lg text-[#DADADA] placeholder:text-[#A8B0AD] focus:outline-none focus:border-[#FB3640] transition-colors resize-none disabled:opacity-50"
            placeholder="Descreva o evento ou observação..."
            required
          />
          <div className="flex items-center justify-end gap-2 mt-3">
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                setNewNote("");
              }}
              disabled={isAdding}
              className="px-4 py-2 text-sm text-[#A8B0AD] hover:text-[#DADADA] transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isAdding || !newNote.trim()}
              className="px-4 py-2 bg-[#FB3640] text-white rounded-lg text-sm font-medium hover:bg-[#FB3640]/90 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isAdding ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                "Salvar Nota"
              )}
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="mb-6 bg-[#FB3640]/10 border border-[#FB3640]/20 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#FB3640] flex-shrink-0 mt-0.5" />
          <p className="text-sm text-[#FB3640]">{error}</p>
        </div>
      )}

      {notes.length === 0 ? (
        <div className="text-center py-12">
          <MessageSquare className="w-12 h-12 text-[#A8B0AD] opacity-50 mx-auto mb-3" />
          <p className="text-sm text-[#A8B0AD]">Nenhum evento registrado ainda</p>
          <p className="text-xs text-[#A8B0AD] mt-1">
            O histórico de ações e observações aparecerá aqui
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {notes.map((note, index) => {
            const isSystem = isSystemNote(note.note);
            const author = Array.isArray(note.author) ? note.author[0] : note.author;
            
            return (
              <div
                key={note.id}
                className="relative pl-8 pb-4 border-l-2 border-[#19352D] last:border-l-0 last:pb-0"
              >
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-[#0E1F18] border-2 border-[#19352D]">
                  <div className={`w-full h-full rounded-full ${isSystem ? "bg-[#F5A524]" : "bg-[#3FA7FF]"}`} />
                </div>

                <div className="bg-[#071A13] rounded-lg border border-[#19352D] p-4 hover:border-[#19352D]/60 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {author?.avatar_url ? (
                        <img
                          src={author.avatar_url}
                          alt={author.full_name || "Usuário"}
                          className="w-6 h-6 rounded-full border border-[#19352D]"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-[#19352D] flex items-center justify-center">
                          <User className="w-3 h-3 text-[#A8B0AD]" />
                        </div>
                      )}
                      <span className="text-sm font-medium text-[#DADADA]">
                        {author?.full_name || "Sistema"}
                      </span>
                      {isSystem && (
                        <span className="px-2 py-0.5 bg-[#F5A524]/10 text-[#F5A524] text-xs font-medium rounded">
                          Sistema
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[#A8B0AD]">
                      <Clock className="w-3 h-3" />
                      {formatDate(note.created_at)}
                    </div>
                  </div>
                  <p className="text-sm text-[#DADADA] leading-relaxed whitespace-pre-wrap">
                    {note.note}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
