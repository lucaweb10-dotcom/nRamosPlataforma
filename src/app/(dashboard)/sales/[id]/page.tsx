import { notFound, redirect } from "next/navigation";

import SaleNotesTimeline from "../../../../components/features/sales/SaleNotesTimeline";
import UpdateStatusForm from "../../../../components/features/sales/UpdateStatusForm";
import Card from "../../../../components/ui/Card";
import { createClient } from "../../../../lib/supabase/server";

type SaleStatus = "PENDENTE_OPERACAO" | "EM_OPERACAO" | "CONCLUIDO" | "CANCELADO";

type SaleDetail = {
  id: string;
  title: string;
  sale_value: number;
  status: SaleStatus;
  created_at: string;
};

type SaleNote = {
  id: string;
  note: string;
  created_at: string;
  author_id: string;
};

type ProfileIdentity = {
  company_id: string;
};

type ProfileName = {
  id: string;
  full_name: string | null;
};

async function getSaleDetails(saleId: string) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("company_id")
    .eq("id", user.id)
    .is("deleted_at", null)
    .single<ProfileIdentity>();

  if (profileError || !profile?.company_id) {
    return {
      sale: null as SaleDetail | null,
      notes: [] as Array<{ id: string; note: string; created_at: string; author_name: string }>,
      error: "Nao foi possivel identificar a empresa do usuario.",
    };
  }

  const { data: sale, error: saleError } = await supabase
    .from("sales")
    .select("id, title, sale_value, status, created_at")
    .eq("id", saleId)
    .eq("company_id", profile.company_id)
    .is("deleted_at", null)
    .single<SaleDetail>();

  if (saleError || !sale) {
    return {
      sale: null as SaleDetail | null,
      notes: [] as Array<{ id: string; note: string; created_at: string; author_name: string }>,
      error: "Venda nao encontrada para esta empresa.",
    };
  }

  const { data: notesData, error: notesError } = await supabase
    .from("sale_notes")
    .select("id, note, created_at, author_id")
    .eq("sale_id", saleId)
    .eq("company_id", profile.company_id)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(100);

  if (notesError) {
    return {
      sale,
      notes: [] as Array<{ id: string; note: string; created_at: string; author_name: string }>,
      error: notesError.message,
    };
  }

  const notes = (notesData ?? []) as SaleNote[];
  const authorIds = Array.from(new Set(notes.map((note) => note.author_id)));

  let authorMap = new Map<string, string>();
  if (authorIds.length > 0) {
    const { data: authors } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", authorIds)
      .is("deleted_at", null);

    (authors as ProfileName[] | null)?.forEach((author) => {
      authorMap.set(author.id, author.full_name ?? "Usuario sem nome");
    });
  }

  return {
    sale,
    notes: notes.map((note) => ({
      id: note.id,
      note: note.note,
      created_at: note.created_at,
      author_name: authorMap.get(note.author_id) ?? "Usuario",
    })),
    error: null as string | null,
  };
}

type SaleDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function SaleDetailsPage({ params }: SaleDetailsPageProps) {
  const { id } = await params;
  const { sale, notes, error } = await getSaleDetails(id);

  if (!sale) {
    notFound();
  }

  return (
    <section className="space-y-3">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary">Detalhes da Ordem</h1>
        <p className="mt-0.5 text-sm text-text-secondary">
          Gestao administrativa e diario de bordo da venda.
        </p>
      </header>

      <div className="grid gap-3 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <Card>
            <h2 className="mb-2 text-base font-semibold text-text-primary">Resumo da Venda</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wide text-text-secondary">Cliente</p>
                <p className="mt-0.5 text-[15px] font-normal text-text-primary">{sale.title}</p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-text-secondary">Valor</p>
                <p className="mt-0.5 text-[15px] font-normal text-text-primary">
                  R$ {Number(sale.sale_value).toLocaleString("pt-BR")}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-text-secondary">Status Atual</p>
                <p className="mt-0.5 text-[15px] font-normal text-text-primary">{sale.status.replaceAll("_", " ")}</p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-text-secondary">Criada em</p>
                <p className="mt-0.5 text-[15px] font-normal text-text-primary">
                  {new Date(sale.created_at).toLocaleString("pt-BR")}
                </p>
              </div>
            </div>
          </Card>

          {error ? (
            <Card>
              <p className="text-sm text-status-warning">{error}</p>
            </Card>
          ) : null}
        </div>

        <div className="space-y-3 lg:col-span-4">
          <Card>
            <h2 className="mb-2 text-base font-semibold text-text-primary">Atualizar Status</h2>
            <UpdateStatusForm currentStatus={sale.status} saleId={sale.id} />
          </Card>

          <SaleNotesTimeline notes={notes} status={sale.status} />
        </div>
      </div>
    </section>
  );
}
