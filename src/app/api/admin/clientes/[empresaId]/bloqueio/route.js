import { NextResponse } from "next/server";

import { getAuthenticatedProfile } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function PATCH(request, context) {
  const auth = await getAuthenticatedProfile();

  if (!auth) {
    return NextResponse.json(
      { success: false, message: "Sessão inválida." },
      { status: 401 },
    );
  }

  if (auth.perfil.role !== "admin" || auth.perfil.status !== "ativo") {
    return NextResponse.json(
      { success: false, message: "Acesso não autorizado." },
      { status: 403 },
    );
  }

  const { empresaId } = await context.params;

  if (!isUuid(empresaId)) {
    return NextResponse.json(
      { success: false, message: "Cliente inválido." },
      { status: 422 },
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Corpo da requisição inválido." },
      { status: 400 },
    );
  }

  if (typeof body?.blocked !== "boolean") {
    return NextResponse.json(
      { success: false, message: "Situação de bloqueio inválida." },
      { status: 422 },
    );
  }

  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";

  if (body.blocked && reason.length < 3) {
    return NextResponse.json(
      { success: false, message: "Informe o motivo do bloqueio." },
      { status: 422 },
    );
  }

  const admin = createAdminClient();
  const { error } = await admin.rpc("alterar_bloqueio_cliente", {
    p_ator_id: auth.perfil.id,
    p_empresa_id: empresaId,
    p_bloqueado: body.blocked,
    p_motivo: reason || null,
  });

  if (error) {
    console.error("[ADMIN] Falha ao alterar bloqueio", {
      companyId: empresaId,
      code: error.code,
      message: error.message,
    });

    return NextResponse.json(
      { success: false, message: "Não foi possível alterar o acesso." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
