import { NextResponse } from "next/server";

import { recordSessionEvent } from "@/lib/audit/session";
import { getAuthenticatedProfile } from "@/lib/auth/guards";

const ALLOWED_ACTIONS = new Set(["sessao.login", "sessao.logout"]);

function jsonError(message, status) {
  return NextResponse.json({ success: false, message }, { status });
}

function getConfiguredOrigin() {
  try {
    return new URL(process.env.SITE_URL).origin;
  } catch {
    return null;
  }
}

export async function POST(request) {
  const configuredOrigin = getConfiguredOrigin();

  if (!configuredOrigin) {
    return jsonError("SITE_URL não configurada.", 503);
  }

  if (request.headers.get("origin") !== configuredOrigin) {
    return jsonError("Origem da requisição não autorizada.", 403);
  }

  const auth = await getAuthenticatedProfile();

  if (!auth || auth.perfil.status !== "ativo") {
    return jsonError("Sessão inválida.", 401);
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return jsonError("Conteúdo inválido.", 400);
  }

  if (!ALLOWED_ACTIONS.has(body?.action)) {
    return jsonError("Ação inválida.", 422);
  }

  try {
    const result = await recordSessionEvent({
      request,
      profile: auth.perfil,
      action: body.action,
    });

    return NextResponse.json(
      { success: true, requestId: result.requestId },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return jsonError(error.message, 500);
  }
}
