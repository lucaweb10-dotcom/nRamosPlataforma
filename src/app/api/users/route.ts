import { NextResponse } from "next/server";
import { getCompanyUsersAction, getSellersForSalesAction } from "@/actions/users";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const context = searchParams.get("context");

    // Se o contexto for "sales", usar getSellersForSalesAction (permite vendedores)
    if (context === "sales") {
      const { data, error } = await getSellersForSalesAction();
      
      if (error) {
        return NextResponse.json({ error }, { status: 400 });
      }

      return NextResponse.json({ users: data });
    }

    // Caso contrário, usar getCompanyUsersAction (apenas ADMIN/ADMINISTRATIVO)
    const { data, error } = await getCompanyUsersAction();

    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }

    return NextResponse.json({ users: data });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Erro ao buscar usuários" },
      { status: 500 }
    );
  }
}
