import "server-only";

import { requireClient } from "@/lib/auth/guards";

const OPEN_INVOICE_STATUSES = new Set(["aberta", "vencida"]);
const BLOCKED_SUBSCRIPTION_STATUSES = new Set(["suspensa", "cancelada"]);

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function isPastGracePeriod(invoice, graceDays) {
  if (!invoice || invoice.status !== "vencida") return false;
  const today = new Date().toISOString().slice(0, 10);
  return today > addDays(invoice.vencimento, graceDays ?? 0);
}

function sortInvoices(invoices) {
  return [...invoices].sort((first, second) => {
    const firstIsOpen = OPEN_INVOICE_STATUSES.has(first.status) ? 1 : 0;
    const secondIsOpen = OPEN_INVOICE_STATUSES.has(second.status) ? 1 : 0;

    if (firstIsOpen !== secondIsOpen) {
      return secondIsOpen - firstIsOpen;
    }

    return String(second.vencimento).localeCompare(String(first.vencimento));
  });
}

function toPortalDto({ perfil, membership, subscription, invoices }) {
  const company = membership.empresa;
  const sortedInvoices = sortInvoices(invoices ?? []);
  const currentInvoice =
    sortedInvoices.find((invoice) => invoice.status === "vencida") ??
    sortedInvoices.find((invoice) => invoice.status === "aberta") ??
    sortedInvoices[0] ??
    null;
  const oldestOverdueInvoice = sortedInvoices
    .filter((invoice) => invoice.status === "vencida")
    .sort((first, second) =>
      String(first.vencimento).localeCompare(String(second.vencimento)),
    )[0];
  const blockedByDelinquency = isPastGracePeriod(
    oldestOverdueInvoice,
    subscription?.tolerancia_dias,
  );
  const blocked =
    company.status === "bloqueado" ||
    Boolean(subscription?.bloqueio_manual) ||
    blockedByDelinquency ||
    BLOCKED_SUBSCRIPTION_STATUSES.has(subscription?.status);

  return {
    customer: {
      id: perfil.id,
      name: perfil.nome,
      email: perfil.email,
      phone: perfil.telefone,
    },
    company: {
      id: company.id,
      name: company.nome_fantasia,
      legalName: company.razao_social,
      document: company.documento,
      billingEmail: company.email_financeiro,
      phone: company.telefone,
      status: company.status,
    },
    subscription: subscription
      ? {
          id: subscription.id,
          status: subscription.status,
          startedAt: subscription.inicio_em,
          nextDueDate: subscription.proximo_vencimento,
          dueDay: subscription.dia_vencimento,
          graceDays: subscription.tolerancia_dias,
          accessUrl: blocked ? null : subscription.acesso_url,
          gateway: subscription.gateway,
          plan: {
            id: subscription.plano.id,
            name: subscription.plano.nome,
            description: subscription.plano.descricao,
            amountCents: subscription.plano.valor_centavos,
            frequency: subscription.plano.periodicidade,
            solution: {
              id: subscription.plano.solucao.id,
              slug: subscription.plano.solucao.slug,
              name: subscription.plano.solucao.nome,
              description: subscription.plano.solucao.descricao,
            },
          },
        }
      : null,
    invoices: sortedInvoices.map((invoice) => ({
      id: invoice.id,
      description: invoice.descricao,
      referenceMonth: invoice.competencia,
      amountCents: invoice.valor_centavos,
      dueDate: invoice.vencimento,
      status: invoice.status,
      gateway: invoice.gateway,
      paymentUrl: invoice.url_pagamento,
      documentUrl: invoice.url_documento,
      paidAt: invoice.paga_em,
      createdAt: invoice.created_at,
      transactions: (invoice.transacoes_pagamento ?? []).map((transaction) => ({
        id: transaction.id,
        status: transaction.status,
        method: transaction.metodo,
        paidAt: transaction.pago_em,
      })),
    })),
    currentInvoiceId: currentInvoice?.id ?? null,
    access: {
      blocked,
      reason:
        company.motivo_bloqueio ||
        (subscription?.bloqueio_manual
          ? subscription?.motivo_bloqueio
          : null) ||
        (blockedByDelinquency
          ? "Existe um pagamento vencido fora do período de tolerância. Regularize a cobrança para liberar o acesso automaticamente."
          : null) ||
        (subscription?.status === "cancelada"
          ? "A assinatura desta conta foi cancelada."
          : subscription?.status === "suspensa"
            ? "A assinatura desta conta está suspensa."
            : null),
    },
  };
}

export async function getClientPortalData() {
  const { supabase, perfil } = await requireClient();

  const { data: membership, error: membershipError } = await supabase
    .from("usuarios_empresas")
    .select(
      `
            empresa_id,
            papel,
            status,
            empresa:empresas_clientes!inner(
                id,
                nome_fantasia,
                razao_social,
                documento,
                email_financeiro,
                telefone,
                status,
                motivo_bloqueio,
                bloqueado_em
            )
        `,
    )
    .eq("usuario_id", perfil.id)
    .eq("status", "ativo")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (membershipError) {
    console.error("[PORTAL] Falha ao consultar empresa", {
      userId: perfil.id,
      code: membershipError.code,
    });
    throw new Error("Não foi possível carregar a empresa desta conta.");
  }

  if (!membership?.empresa) {
    throw new Error("Esta conta ainda não está vinculada a uma empresa.");
  }

  const [subscriptionResult, invoicesResult] = await Promise.all([
    supabase
      .from("assinaturas")
      .select(
        `
                id,
                status,
                inicio_em,
                proximo_vencimento,
                dia_vencimento,
                tolerancia_dias,
                bloqueio_manual,
                motivo_bloqueio,
                acesso_url,
                gateway,
                created_at,
                plano:planos!inner(
                    id,
                    nome,
                    descricao,
                    valor_centavos,
                    periodicidade,
                    solucao:solucoes!inner(id, slug, nome, descricao)
                )
            `,
      )
      .eq("empresa_id", membership.empresa_id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("faturas")
      .select(
        `
                id,
                descricao,
                competencia,
                valor_centavos,
                vencimento,
                status,
                gateway,
                url_pagamento,
                url_documento,
                paga_em,
                created_at,
                transacoes_pagamento(id, status, metodo, pago_em)
            `,
      )
      .eq("empresa_id", membership.empresa_id)
      .order("vencimento", { ascending: false })
      .limit(24),
  ]);

  if (subscriptionResult.error || invoicesResult.error) {
    console.error("[PORTAL] Falha ao consultar financeiro", {
      companyId: membership.empresa_id,
      subscriptionCode: subscriptionResult.error?.code,
      invoicesCode: invoicesResult.error?.code,
    });
    throw new Error("Não foi possível carregar os dados financeiros.");
  }

  return toPortalDto({
    perfil,
    membership,
    subscription: subscriptionResult.data,
    invoices: invoicesResult.data,
  });
}
