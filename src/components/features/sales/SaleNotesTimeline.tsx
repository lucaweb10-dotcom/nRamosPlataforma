import Card from "../../../components/ui/Card";

type SaleStatus = "PENDENTE_OPERACAO" | "EM_OPERACAO" | "CONCLUIDO" | "CANCELADO";

type SaleNote = {
  id: string;
  note: string;
  created_at: string;
  author_name: string;
};

type SaleNotesTimelineProps = {
  status: SaleStatus;
  notes: SaleNote[];
};

function statusBadgeClasses(status: SaleStatus) {
  if (status === "CANCELADO") {
    return "bg-surface-soft text-status-error border-border-card";
  }

  if (status === "CONCLUIDO") {
    return "bg-surface-soft text-status-success border-border-card";
  }

  if (status === "EM_OPERACAO") {
    return "bg-surface-soft text-status-info border-border-card";
  }

  return "bg-surface-soft text-status-warning border-border-card";
}

function statusLabel(status: SaleStatus) {
  if (status === "EM_OPERACAO") {
    return "EM ROTA";
  }

  return status.replaceAll("_", " ");
}

export default function SaleNotesTimeline({ status, notes }: SaleNotesTimelineProps) {
  return (
    <Card className="h-full">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-base font-semibold text-text-primary">Diario de Bordo</h2>
        <span
          className={`rounded-full border px-1 py-0.5 text-xs font-semibold ${statusBadgeClasses(status)}`}
        >
          {statusLabel(status)}
        </span>
      </div>

      {notes.length === 0 ? (
        <p className="text-sm text-text-secondary">Nenhuma observacao registrada ainda.</p>
      ) : (
        <div className="space-y-2">
          {notes.map((note) => (
            <article className="rounded-md border border-border-card bg-surface-soft p-2" key={note.id}>
              <p className="text-[15px] font-normal text-text-primary">{note.note}</p>
              <p className="mt-1 text-xs text-text-secondary">{note.author_name}</p>
              <p className="text-xs text-text-secondary">
                {new Date(note.created_at).toLocaleString("pt-BR")}
              </p>
            </article>
          ))}
        </div>
      )}
    </Card>
  );
}
