import { NextResponse } from "next/server";

import { getAuthenticatedProfile } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function isValidDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

function isValidAccessUrl(value) {
  if (!value) return true;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function POST(request, context) {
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
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Corpo da requisição inválido." },
      { status: 400 },
    );
  }

  const planId = typeof body?.planId === "string" ? body.planId.trim() : "";
  const startDate =
    typeof body?.startDate === "string" ? body.startDate.trim() : "";
  const firstDueDate =
    typeof body?.firstDueDate === "string" ? body.firstDueDate.trim() : "";
  const accessUrl =
    typeof body?.accessUrl === "string" ? body.accessUrl.trim() : "";

  if (!isUuid(empresaId) || !isUuid(planId)) {
    return NextResponse.json(
      { success: false, message: "Cliente ou plano inválido." },
      { status: 422 },
    );
  }

  if (!isValidDate(startDate) || !isValidDate(firstDueDate)) {
    return NextResponse.json(
      { success: false, message: "Informe datas válidas." },
      { status: 422 },
    );
  }

  const dueDay = Number(firstDueDate.slice(-2));

  if (dueDay < 1 || dueDay > 28 || firstDueDate < startDate) {
    return NextResponse.json(
      {
        success: false,
        message:
          "O vencimento deve ser posterior ao início e usar um dia entre 1 e 28.",
      },
      { status: 422 },
    );
  }

  if (!isValidAccessUrl(accessUrl)) {
    return NextResponse.json(
      { success: false, message: "Informe uma URL de acesso válida." },
      { status: 422 },
    );
  }

  const admin = createAdminClient();
  const { error } = await admin.rpc("cadastrar_assinatura_empresa", {
    p_ator_id: auth.perfil.id,
    p_empresa_id: empresaId,
    p_plano_id: planId,
    p_inicio_em: startDate,
    p_primeiro_vencimento: firstDueDate,
    p_acesso_url: accessUrl || null,
  });

  if (error) {
    console.error("[ADMIN] Falha ao configurar assinatura", {
      companyId: empresaId,
      code: error.code,
      message: error.message,
    });

    return NextResponse.json(
      {
        success: false,
        message: error.message?.includes("já possui")
          ? "Este cliente já possui uma assinatura vigente."
          : "Não foi possível configurar a assinatura.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
