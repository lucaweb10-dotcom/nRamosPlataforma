import { redirect } from "next/navigation";
import Link from "next/link";

import Card from "../../../components/ui/Card";
import NewSaleForm from "../../../components/features/sales/NewSaleForm";
import { createClient } from "../../../lib/supabase/server";

type SaleRow = {
  id: string;
  title: string;
  sale_value: number;
  status: string;
  created_at: string;
};

type ProfileCompany = {
  company_id: string;
};

async function getLatestSales() {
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
    .single<ProfileCompany>();

  if (profileError || !profile?.company_id) {
    return { sales: [] as SaleRow[], error: "Nao foi possivel carregar a empresa do usuario." };
  }

  const { data: sales, error } = await supabase
    .from("sales")
    .select("id, title, sale_value, status, created_at")
    .eq("company_id", profile.company_id)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(5);

  if (error) {
    return { sales: [] as SaleRow[], error: error.message };
  }

  return { sales: (sales ?? []) as SaleRow[], error: null as string | null };
}

export default async function SalesPage() {
  const { sales, error } = await getLatestSales();

  return (
    <section className="space-y-3">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary">Ordens de Mudanca</h1>
        <p className="mt-0.5 text-sm text-text-secondary">
          Registre novas vendas para alimentar o placar e acompanhar a operacao.
        </p>
      </header>

      <Card>
        <h2 className="mb-2 text-base font-semibold text-text-primary">Nova Venda</h2>
        <NewSaleForm />
      </Card>

      <Card>
        <h2 className="mb-2 text-base font-semibold text-text-primary">Ultimas 5 Vendas</h2>

        {error ? <p className="mb-2 text-sm text-status-warning">{error}</p> : null}

        {sales.length === 0 ? (
          <p className="text-sm text-text-secondary">
            Nenhuma venda registrada ainda. Cadastre a primeira ordem para iniciar o ranking.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border-card text-text-secondary">
                  <th className="py-1 pr-2 font-semibold">Cliente</th>
                  <th className="py-1 pr-2 font-semibold">Valor</th>
                  <th className="py-1 pr-2 font-semibold">Status</th>
                  <th className="py-1 font-semibold">Data</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr className="border-b border-border-card/60 text-text-primary" key={sale.id}>
                    <td className="py-1 pr-2">
                      <Link className="transition-colors hover:text-brand-primary" href={`/sales/${sale.id}`}>
                        {sale.title}
                      </Link>
                    </td>
                    <td className="py-1 pr-2">R$ {Number(sale.sale_value).toLocaleString("pt-BR")}</td>
                    <td className="py-1 pr-2">{sale.status}</td>
                    <td className="py-1">{new Date(sale.created_at).toLocaleDateString("pt-BR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </section>
  );
}
