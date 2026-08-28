import "server-only";

import { requireAdmin } from "@/lib/auth/guards";

const RECEIVABLE_STATUSES = new Set(["aberta", "vencida"]);
const RECURRING_STATUSES = new Set(["ativa", "inadimplente", "pendente"]);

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

function firstBy(items, key, value) {
  return items.find((item) => item[key] === value) ?? null;
}

function buildDashboardDto({
  companies,
  memberships,
  subscriptions,
  invoices,
  plans,
  activities,
}) {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const clients = companies.map((company) => {
    const membership = firstBy(memberships, "empresa_id", company.id);
    const subscription = firstBy(subscriptions, "empresa_id", company.id);
    const companyInvoices = invoices.filter(
      (invoice) => invoice.empresa_id === company.id,
    );
    const currentInvoice =
      companyInvoices.find((invoice) => invoice.status === "vencida") ??
      companyInvoices.find((invoice) => invoice.status === "aberta") ??
      companyInvoices[0] ??
      null;
    const oldestOverdueInvoice = companyInvoices
      .filter((invoice) => invoice.status === "vencida")
      .sort((first, second) =>
        String(first.vencimento).localeCompare(String(second.vencimento)),
      )[0];
    const manuallyBlocked =
      company.status === "bloqueado" ||
      Boolean(subscription?.bloqueio_manual);
    const automaticallyBlocked = isPastGracePeriod(
      oldestOverdueInvoice,
      subscription?.tolerancia_dias,
    );

    return {
      id: company.id,
      name: company.nome_fantasia,
      legalName: company.razao_social,
      billingEmail: company.email_financeiro,
      phone: company.telefone,
      status: company.status,
      blockReason: company.motivo_bloqueio,
      blockedAt: company.bloqueado_em,
      accessBlocked: manuallyBlocked || automaticallyBlocked,
      manuallyBlocked,
      automaticallyBlocked,
      responsible: membership?.perfil
        ? {
            id: membership.perfil.id,
            name: membership.perfil.nome,
            email: membership.perfil.email,
            phone: membership.perfil.telefone,
          }
        : null,
      subscription: subscription
        ? {
            id: subscription.id,
            status: subscription.status,
            nextDueDate: subscription.proximo_vencimento,
            accessUrl: subscription.acesso_url,
            manuallyBlocked: subscription.bloqueio_manual,
            graceDays: subscription.tolerancia_dias,
            plan: {
              id: subscription.plano.id,
              name: subscription.plano.nome,
              amountCents: subscription.plano.valor_centavos,
              frequency: subscription.plano.periodicidade,
              solutionName: subscription.plano.solucao.nome,
            },
          }
        : null,
      currentInvoice: currentInvoice
        ? {
            id: currentInvoice.id,
            amountCents: currentInvoice.valor_centavos,
            dueDate: currentInvoice.vencimento,
            status: currentInvoice.status,
          }
        : null,
    };
  });

  const receivedThisMonth = invoices
    .filter(
      (invoice) =>
        invoice.status === "paga" &&
        invoice.paga_em?.slice(0, 7) === currentMonth,
    )
    .reduce((total, invoice) => total + invoice.valor_centavos, 0);
  const receivable = invoices
    .filter((invoice) => RECEIVABLE_STATUSES.has(invoice.status))
    .reduce((total, invoice) => total + invoice.valor_centavos, 0);
  const recurringForecast = subscriptions
    .filter((subscription) => RECURRING_STATUSES.has(subscription.status))
    .reduce(
      (total, subscription) => total + subscription.plano.valor_centavos,
      0,
    );

  return {
    clients,
    plans: plans.map((plan) => ({
      id: plan.id,
      name: plan.nome,
      description: plan.descricao,
      amountCents: plan.valor_centavos,
      frequency: plan.periodicidade,
      active: plan.ativo,
      solution: {
        id: plan.solucao.id,
        slug: plan.solucao.slug,
        name: plan.solucao.nome,
      },
    })),
    metrics: {
      receivedThisMonth,
      activeClients: companies.filter((company) => company.status === "ativo")
        .length,
      receivable,
      blockedClients: clients.filter((client) => client.accessBlocked).length,
      recurringForecast,
    },
    activities: activities.map((activity) => ({
      id: activity.id,
      action: activity.acao,
      entity: activity.entidade,
      entityId: activity.entidade_id,
      data: activity.dados,
      createdAt: activity.created_at,
      actor: activity.ator
        ? {
            id: activity.ator.id,
            name: activity.ator.nome,
            email: activity.ator.email,
            role: activity.ator.role,
          }
        : null,
    })),
  };
}

export async function getAdminDashboardData() {
  const { supabase } = await requireAdmin();

  const [
    companiesResult,
    membershipsResult,
    subscriptionsResult,
    invoicesResult,
    plansResult,
    activitiesResult,
  ] = await Promise.all([
    supabase
      .from("empresas_clientes")
      .select(
        "id, nome_fantasia, razao_social, email_financeiro, telefone, status, motivo_bloqueio, bloqueado_em, created_at",
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("usuarios_empresas")
      .select(
        `
                empresa_id,
                usuario_id,
                papel,
                status,
                perfil:perfis(id, nome, email, telefone, status)
            `,
      )
      .eq("status", "ativo")
      .order("created_at", { ascending: true }),
    supabase
      .from("assinaturas")
      .select(
        `
                id,
                empresa_id,
                status,
                proximo_vencimento,
                tolerancia_dias,
                bloqueio_manual,
                acesso_url,
                created_at,
                plano:planos!inner(
                    id,
                    nome,
                    valor_centavos,
                    periodicidade,
                    solucao:solucoes!inner(id, nome)
                )
            `,
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("faturas")
      .select(
        "id, empresa_id, assinatura_id, valor_centavos, vencimento, status, paga_em, created_at",
      )
      .order("vencimento", { ascending: false }),
    supabase
      .from("planos")
      .select(
        `
                id,
                nome,
                descricao,
                valor_centavos,
                periodicidade,
                ativo,
                solucao:solucoes!inner(id, slug, nome, ativo)
            `,
      )
      .eq("ativo", true)
      .order("nome", { ascending: true }),
    supabase
      .from("eventos_auditoria")
      .select(
        `
                id,
                entidade,
                entidade_id,
                acao,
                dados,
                created_at,
                ator:perfis!eventos_auditoria_ator_id_fkey(
                    id,
                    nome,
                    email,
                    role
                )
            `,
      )
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const results = [
    companiesResult,
    membershipsResult,
    subscriptionsResult,
    invoicesResult,
    plansResult,
    activitiesResult,
  ];
  const failedResult = results.find((result) => result.error);

  if (failedResult) {
    console.error("[ADMIN] Falha ao carregar dashboard", {
      code: failedResult.error.code,
      message: failedResult.error.message,
    });
    throw new Error("Não foi possível carregar os dados administrativos.");
  }

  return buildDashboardDto({
    companies: companiesResult.data ?? [],
    memberships: membershipsResult.data ?? [],
    subscriptions: subscriptionsResult.data ?? [],
    invoices: invoicesResult.data ?? [],
    plans: plansResult.data ?? [],
    activities: activitiesResult.data ?? [],
  });
}
