import { NextResponse } from "next/server";

import { createAdminClient } from "../../../../lib/supabase/admin";

type RegisterPayload = {
  companyName: string;
  managerName: string;
  email: string;
  password: string;
};

function isValidPayload(payload: RegisterPayload): boolean {
  return Boolean(
    payload.companyName?.trim() &&
      payload.managerName?.trim() &&
      payload.email?.trim() &&
      payload.password?.trim()
  );
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as RegisterPayload;

    if (!isValidPayload(payload)) {
      return NextResponse.json(
        { error: "Preencha todos os campos obrigatorios." },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();

    const { data: createdUser, error: createUserError } =
      await supabaseAdmin.auth.admin.createUser({
        email: payload.email.trim(),
        password: payload.password,
        email_confirm: true,
      });

    if (createUserError || !createdUser.user?.id) {
      return NextResponse.json(
        { error: createUserError?.message ?? "Nao foi possivel criar o usuario." },
        { status: 400 }
      );
    }

    const { error: bootstrapError } = await supabaseAdmin.rpc(
      "bootstrap_company_for_user",
      {
        p_user_id: createdUser.user.id,
        p_company_name: payload.companyName.trim(),
        p_full_name: payload.managerName.trim(),
      }
    );

    if (bootstrapError) {
      await supabaseAdmin.auth.admin.deleteUser(createdUser.user.id);
      return NextResponse.json(
        { error: bootstrapError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Falha inesperada no onboarding da empresa." },
      { status: 500 }
    );
  }
}
