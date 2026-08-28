import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

const DEFAULT_HORIZON_DAYS = 30;

export async function generateRecurringInvoices({ actorId = null } = {}) {
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("gerar_faturas_recorrentes", {
    p_referencia: null,
    p_horizonte_dias: DEFAULT_HORIZON_DAYS,
    p_ator_id: actorId,
  });

  if (error) {
    console.error("[BILLING] Falha ao gerar faturas recorrentes", {
      actorId,
      code: error.code,
      message: error.message,
    });
    throw new Error("Não foi possível gerar as próximas cobranças.");
  }

  return {
    executed: data?.executado === true,
    reason: data?.motivo ?? null,
    referenceDate: data?.referencia ?? null,
    horizonDate: data?.horizonte_ate ?? null,
    subscriptionsProcessed: data?.assinaturas_processadas ?? 0,
    invoicesCreated: data?.faturas_criadas ?? 0,
    existingInvoices: data?.faturas_existentes ?? 0,
    freeInvoicesSettled: data?.faturas_gratuitas_regularizadas ?? 0,
  };
}
