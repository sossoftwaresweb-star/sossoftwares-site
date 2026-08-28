import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export async function processDelinquency({ actorId = null } = {}) {
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("processar_inadimplencia", {
    p_referencia: null,
    p_ator_id: actorId,
  });

  if (error) {
    console.error("[BILLING] Falha ao processar inadimplência", {
      actorId,
      code: error.code,
      message: error.message,
    });
    throw new Error("Não foi possível atualizar as cobranças vencidas.");
  }

  return {
    executed: data?.executado === true,
    reason: data?.motivo ?? null,
    referenceDate: data?.referencia ?? null,
    invoicesOverdue: data?.faturas_vencidas ?? 0,
    subscriptionsDelinquent: data?.assinaturas_inadimplentes ?? 0,
    subscriptionsRestored: data?.assinaturas_regularizadas ?? 0,
    accessesBlocked: data?.acessos_bloqueados ?? 0,
    withinGracePeriod: data?.em_tolerancia ?? 0,
  };
}
