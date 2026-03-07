"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import Button from "../../../components/ui/Button";
import { updateSaleStatusService } from "../../../lib/application/sales/updateSaleStatusService";

type SaleStatus = "PENDENTE_OPERACAO" | "EM_OPERACAO" | "CONCLUIDO" | "CANCELADO";

type UpdateStatusFormProps = {
  saleId: string;
  currentStatus: SaleStatus;
};

const STATUS_OPTIONS: Array<{ value: SaleStatus; label: string }> = [
  { value: "EM_OPERACAO", label: "EM ROTA" },
  { value: "CONCLUIDO", label: "CONCLUIDO" },
  { value: "CANCELADO", label: "CANCELADO" },
  { value: "PENDENTE_OPERACAO", label: "PENDENTE OPERACAO" },
];

export default function UpdateStatusForm({ saleId, currentStatus }: UpdateStatusFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [status, setStatus] = useState<SaleStatus>(currentStatus);
  const [noteText, setNoteText] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const result = await updateSaleStatusService({
        sale_id: saleId,
        new_status: status,
        note_text: noteText,
      });

      if (!result.success) {
        setFeedback(result.error ?? "Falha ao atualizar status.");
        return;
      }

      setNoteText("");
      setFeedback("Status atualizado com sucesso.");
      router.refresh();
    });
  }

  return (
    <form className="space-y-2" onSubmit={handleSubmit}>
      <div className="space-y-0.5">
        <label className="text-sm text-text-secondary" htmlFor="status">
          Novo Status
        </label>
        <select
          className="w-full rounded-md border border-border-card bg-surface-soft px-2 py-1 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
          id="status"
          name="status"
          value={status}
          onChange={(event) => setStatus(event.target.value as SaleStatus)}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-0.5">
        <label className="text-sm text-text-secondary" htmlFor="noteText">
          Observacao
        </label>
        <textarea
          className="min-h-28 w-full rounded-md border border-border-card bg-surface-soft px-2 py-1 text-sm text-text-primary placeholder:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
          id="noteText"
          name="noteText"
          placeholder="Descreva a acao operacional realizada..."
          required
          value={noteText}
          onChange={(event) => setNoteText(event.target.value)}
        />
      </div>

      {feedback ? <p className="text-sm text-text-secondary">{feedback}</p> : null}

      <Button fullWidth type="submit" variant="primary" disabled={isPending}>
        {isPending ? "Atualizando..." : "Atualizar Status"}
      </Button>
    </form>
  );
}
