import "server-only";

import { createHmac, randomUUID } from "node:crypto";

import { createAdminClient } from "@/lib/supabase/admin";

const SESSION_ACTIONS = new Set(["sessao.login", "sessao.logout"]);

function getIpHash(request) {
  const secret = process.env.CRON_SECRET?.trim();
  const forwardedIp = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();

  if (!secret || secret.length < 32 || !forwardedIp) return null;

  return createHmac("sha256", `${secret}:audit-ip`)
    .update(forwardedIp)
    .digest("hex");
}

export async function recordSessionEvent({ request, profile, action }) {
  if (!SESSION_ACTIONS.has(action)) {
    throw new Error("Ação de sessão inválida.");
  }

  const requestId = randomUUID();
  const userAgent = request.headers.get("user-agent")?.slice(0, 300) || null;
  const ipHash = getIpHash(request);
  const admin = createAdminClient();
  const { error } = await admin.from("eventos_auditoria").insert({
    ator_id: profile.id,
    entidade: "sessao",
    entidade_id: profile.id,
    acao: action,
    dados: {
      role: profile.role,
      request_id: requestId,
      user_agent: userAgent,
      ...(ipHash && { ip_hash: ipHash }),
    },
  });

  if (error) {
    console.error("[AUDIT] Falha ao registrar evento de sessão", {
      action,
      actorId: profile.id,
      requestId,
      code: error.code,
    });
    throw new Error("Não foi possível registrar o evento de segurança.");
  }

  return { requestId };
}
