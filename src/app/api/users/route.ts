import { NextResponse } from "next/server";
import { getCompanyUsersAction } from "@/actions/users";

export async function GET() {
  try {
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
