import { NextRequest, NextResponse } from "next/server";
import { createClient } from "../../../../lib/supabase/server";
import { createAdminClient } from "../../../../lib/supabase/admin";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const companyId = searchParams.get("company_id");
    const timeframe = searchParams.get("timeframe") || "MONTH";

    if (!companyId) {
      return NextResponse.json({ error: "company_id é obrigatório" }, { status: 400 });
    }

    const adminSupabase = createAdminClient();

    let dateFilter = new Date();
    switch (timeframe.toUpperCase()) {
      case "DAY":
        dateFilter.setUTCHours(0, 0, 0, 0);
        break;
      case "WEEK":
        dateFilter.setUTCDate(dateFilter.getUTCDate() - dateFilter.getUTCDay());
        dateFilter.setUTCHours(0, 0, 0, 0);
        break;
      case "MONTH":
        dateFilter.setUTCDate(1);
        dateFilter.setUTCHours(0, 0, 0, 0);
        break;
      case "YEAR":
        dateFilter.setUTCMonth(0, 1);
        dateFilter.setUTCHours(0, 0, 0, 0);
        break;
    }

    const { data: sales, error: salesError } = await adminSupabase
      .from("sales")
      .select("status, sale_value, insurance_value")
      .eq("company_id", companyId)
      .is("deleted_at", null)
      .gte("created_at", dateFilter.toISOString());

    if (salesError) {
      console.error("[Conversion API] Error:", salesError);
      return NextResponse.json({ error: salesError.message }, { status: 500 });
    }

    const orcamentos = sales?.filter((s) => s.status === "ORCAMENTO") || [];
    const vendasFechadas = sales?.filter((s) => ["PENDENTE_OPERACAO", "EM_OPERACAO", "CONCLUIDO"].includes(s.status)) || [];

    const totalOrcamentos = orcamentos.length;
    const totalVendasFechadas = vendasFechadas.length;
    const conversionRate = totalOrcamentos > 0 ? (totalVendasFechadas / totalOrcamentos) * 100 : 0;

    const orcamentosValue = orcamentos.reduce(
      (sum, s) => sum + Number(s.sale_value) + Number(s.insurance_value || 0),
      0
    );
    const vendasValue = vendasFechadas.reduce(
      (sum, s) => sum + Number(s.sale_value) + Number(s.insurance_value || 0),
      0
    );

    return NextResponse.json({
      total_orcamentos: totalOrcamentos,
      total_vendas_fechadas: totalVendasFechadas,
      conversion_rate: conversionRate,
      orcamentos_value: orcamentosValue,
      vendas_value: vendasValue,
    });
  } catch (error: any) {
    console.error("[Conversion API] Fatal error:", error);
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 });
  }
}
