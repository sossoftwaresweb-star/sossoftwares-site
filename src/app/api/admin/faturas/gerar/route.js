import { NextResponse } from "next/server";

import { getAuthenticatedProfile } from "@/lib/auth/guards";
import { generateRecurringInvoices } from "@/lib/billing/recurring-invoices";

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

  if (!auth) {
    return jsonError("Sessão inválida.", 401);
  }

  if (auth.perfil.role !== "admin" || auth.perfil.status !== "ativo") {
    return jsonError("Acesso não autorizado.", 403);
  }

  try {
    const result = await generateRecurringInvoices({
      actorId: auth.perfil.id,
    });

    return NextResponse.json({ success: true, result });
  } catch (error) {
    return jsonError(error.message, 500);
  }
}
