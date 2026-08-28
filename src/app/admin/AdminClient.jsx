"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

function Icon({ name, className = "h-5 w-5" }) {
  const paths = {
    card: "M3 5h18v14H3zM3 9h18M7 15h3",
    chart: "M4 19V9M10 19V5M16 19v-7M22 19H2",
    close: "M18 6 6 18M6 6l12 12",
    lock: "M6 10V7a6 6 0 0 1 12 0v3M5 10h14v12H5z",
    logout: "M10 17l5-5-5-5M15 12H3M14 3h7v18h-7",
    plus: "M12 5v14M5 12h14",
    refresh:
      "M20 11a8 8 0 1 0-2.34 5.66M20 4v7h-7",
    search: "m21 21-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
    unlock: "M8 10V7a4 4 0 0 1 7.5-2M5 10h14v12H5z",
    users:
      "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

function formatCurrency(amountCents) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format((amountCents ?? 0) / 100);
}

function formatDate(value) {
  if (!value) return "A definir";
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(
    new Date(`${value}T12:00:00Z`),
  );
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(value));
}

function defaultDates() {
  const today = new Date();
  const firstDueDate = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    Math.min(today.getDate(), 28),
  );

  return {
    start: today.toISOString().slice(0, 10),
    due: firstDueDate.toISOString().slice(0, 10),
  };
}

function emptyClientForm() {
  const dates = defaultDates();
  return {
    nome: "",
    empresa: "",
    email: "",
    telefone: "",
    senha: "",
    planoId: "",
    inicioEm: dates.start,
    primeiroVencimento: dates.due,
    acessoUrl: "",
  };
}

function emptySubscriptionForm(planId = "") {
  const dates = defaultDates();
  return {
    planId,
    startDate: dates.start,
    firstDueDate: dates.due,
    accessUrl: "",
  };
}

const EMPTY_PLAN_FORM = {
  solutionName: "",
  solutionSlug: "",
  solutionDescription: "",
  planName: "",
  planDescription: "",
  amount: "",
  periodicity: "mensal",
};

function Modal({ title, description, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[1.75rem] border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#101827]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5 dark:border-white/10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-sky-600">
              SOS Softwares
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-950 dark:text-white">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-white/10"
            aria-label="Fechar"
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, className = "", children }) {
  return (
    <label className={`space-y-2 ${className}`}>
      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-500 dark:border-white/10 dark:bg-white/5";

function getClientStatus(client) {
  if (client.manuallyBlocked)
    return {
      label: "Bloqueado",
      className:
        "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
    };
  if (client.automaticallyBlocked)
    return {
      label: "Bloqueado por atraso",
      className:
        "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
    };
  if (!client.subscription)
    return {
      label: "Sem assinatura",
      className:
        "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300",
    };
  if (client.currentInvoice?.status === "vencida")
    return {
      label: "Inadimplente",
      className:
        "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
    };
  if (client.currentInvoice?.status === "aberta")
    return {
      label: "Em aberto",
      className:
        "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
    };
  return {
    label: "Em dia",
    className:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
  };
}

function activityLabel(action) {
  const labels = {
    "cliente.assinatura_criada": "Cliente e assinatura criados",
    "cliente.assinatura_configurada": "Assinatura configurada",
    "cliente.bloqueado": "Cliente bloqueado",
    "cliente.desbloqueado": "Cliente desbloqueado",
    "cliente.criado": "Cliente criado",
    "fatura.gerada_automaticamente": "Cobrança recorrente gerada",
    "fatura.marcada_vencida": "Cobrança marcada como vencida",
    "assinatura.inadimplente": "Assinatura inadimplente",
    "assinatura.regularizada": "Assinatura regularizada",
    "cobranca.lembrete_enviado": "Lembrete de cobrança enviado",
    "conta.senha_redefinida": "Senha da conta redefinida",
    "sessao.login": "Acesso realizado",
    "sessao.logout": "Sessão encerrada",
    "plano.criado": "Plano criado",
  };
  return labels[action] ?? action;
}

export default function AdminClient({ dashboard }) {
  const router = useRouter();
  const [modal, setModal] = useState(null);
  const [clientForm, setClientForm] = useState(emptyClientForm);
  const [subscriptionForm, setSubscriptionForm] = useState(() =>
    emptySubscriptionForm(dashboard.plans[0]?.id),
  );
  const [planForm, setPlanForm] = useState(EMPTY_PLAN_FORM);
  const [blockReason, setBlockReason] = useState("");
  const [selectedClient, setSelectedClient] = useState(null);
  const [search, setSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [billingMessage, setBillingMessage] = useState(null);

  const filteredClients = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return dashboard.clients;
    return dashboard.clients.filter((client) =>
      [client.name, client.billingEmail, client.responsible?.name]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term)),
    );
  }, [dashboard.clients, search]);

  function closeModal() {
    if (submitting) return;
    setModal(null);
    setSelectedClient(null);
    setBlockReason("");
    setMessage("");
  }

  async function request(url, options) {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok || !data.success)
      throw new Error(data?.message || "Não foi possível concluir a operação.");
    return data;
  }

  async function createPlan(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    try {
      await request("/api/admin/planos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(planForm),
      });
      setPlanForm(EMPTY_PLAN_FORM);
      setModal(null);
      router.refresh();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function createCustomer(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    try {
      await request("/api/admin/criar-cliente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clientForm),
      });
      setClientForm(emptyClientForm());
      setModal(null);
      router.refresh();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function changeBlock(client, blocked, reason = "") {
    setSubmitting(true);
    setMessage("");
    try {
      await request(`/api/admin/clientes/${client.id}/bloqueio`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blocked, reason }),
      });
      setModal(null);
      setSelectedClient(null);
      setBlockReason("");
      router.refresh();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function configureSubscription(event) {
    event.preventDefault();
    if (!selectedClient) return;
    setSubmitting(true);
    setMessage("");
    try {
      await request(`/api/admin/clientes/${selectedClient.id}/assinatura`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscriptionForm),
      });
      setSubscriptionForm(emptySubscriptionForm(dashboard.plans[0]?.id));
      setModal(null);
      setSelectedClient(null);
      router.refresh();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function generateInvoices() {
    if (submitting) return;

    setSubmitting(true);
    setBillingMessage(null);

    try {
      const data = await request("/api/admin/faturas/gerar", {
        method: "POST",
      });
      const result = data.result;

      setBillingMessage({
        type: "success",
        text: result.executed
          ? `${result.invoicesCreated} nova(s) cobrança(s) gerada(s); ${result.existingInvoices} já existia(m).`
          : "A geração já estava em andamento. Tente novamente em instantes.",
      });
      router.refresh();
    } catch (error) {
      setBillingMessage({ type: "error", text: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/auditoria", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "sessao.logout" }),
    }).catch((error) => {
      console.error("Falha ao registrar saída:", error);
    });
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  const metrics = [
    [
      "Recebido no mês",
      formatCurrency(dashboard.metrics.receivedThisMonth),
      "chart",
    ],
    ["Clientes ativos", String(dashboard.metrics.activeClients), "users"],
    ["A receber", formatCurrency(dashboard.metrics.receivable), "card"],
    ["Clientes bloqueados", String(dashboard.metrics.blockedClients), "lock"],
  ];

  return (
    <main className="min-h-screen bg-[#f4f7fb] text-slate-900 dark:bg-[#090f1c] dark:text-white">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white px-5 py-7 dark:border-white/10 dark:bg-[#0d1423] lg:flex lg:flex-col">
          <div className="flex items-center gap-3 px-2">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-950 font-black text-white dark:bg-white dark:text-slate-950">
              SOS
            </div>
            <div>
              <p className="font-black tracking-tight">SOS Softwares</p>
              <p className="text-xs text-slate-500">Central administrativa</p>
            </div>
          </div>
          <nav className="mt-10 space-y-1">
            <a
              href="#overview"
              className="flex w-full items-center gap-3 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white dark:bg-white dark:text-slate-950"
            >
              <Icon name="chart" />
              Visão geral
            </a>
            <a
              href="#clients"
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5"
            >
              <Icon name="users" />
              Clientes
            </a>
          </nav>
          <div className="mt-auto rounded-2xl border border-slate-200 p-4 dark:border-white/10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
              Receita recorrente
            </p>
            <p className="mt-2 text-xl font-black">
              {formatCurrency(dashboard.metrics.recurringForecast)}
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Previsão baseada nas assinaturas vigentes.
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="mt-3 flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5"
          >
            <Icon name="logout" />
            Sair
          </button>
        </aside>

        <section className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 xl:p-10">
          <header
            id="overview"
            className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm font-semibold text-sky-600">
                Painel administrativo
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
                Clientes e assinaturas
              </h1>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Dados reais de planos, cobranças e acessos.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={generateInvoices}
                disabled={submitting}
                className="flex h-11 items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 text-sm font-bold text-sky-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300"
              >
                <Icon name="refresh" className="h-4 w-4" />
                {submitting ? "Gerando..." : "Gerar cobranças"}
              </button>
              <button
                type="button"
                onClick={() => setModal("plan")}
                className="flex h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold dark:border-white/10 dark:bg-white/5"
              >
                <Icon name="plus" className="h-4 w-4" />
                Novo plano
              </button>
              <button
                type="button"
                onClick={() => {
                  setClientForm((current) => ({
                    ...current,
                    planoId: current.planoId || dashboard.plans[0]?.id || "",
                  }));
                  setModal("client");
                }}
                disabled={dashboard.plans.length === 0}
                className="flex h-11 items-center gap-2 rounded-2xl bg-slate-950 px-4 text-sm font-bold text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-slate-950"
              >
                <Icon name="plus" className="h-4 w-4" />
                Novo cliente
              </button>
            </div>
          </header>

          {billingMessage && (
            <div
              className={`mt-6 rounded-2xl border p-4 text-sm font-semibold ${
                billingMessage.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200"
                  : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-200"
              }`}
              role="status"
            >
              {billingMessage.text}
            </div>
          )}

          {dashboard.plans.length === 0 && (
            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
              Cadastre o primeiro plano para liberar o cadastro completo de
              clientes.
            </div>
          )}

          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(([label, value, icon]) => (
              <div
                key={label}
                className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0f1728]"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {label}
                    </p>
                    <p className="mt-3 text-3xl font-black tracking-tight">
                      {value}
                    </p>
                  </div>
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200">
                    <Icon name={icon} />
                  </span>
                </div>
              </div>
            ))}
          </div>

          <section
            id="clients"
            className="mt-5 rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#0f1728]"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-black">Clientes e cobranças</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Controle de assinatura e acesso ao portal.
                </p>
              </div>
              <label className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-slate-500 dark:bg-white/5">
                <Icon name="search" className="h-4 w-4" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="w-44 bg-transparent text-xs outline-none"
                  placeholder="Buscar cliente"
                />
              </label>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="pb-3 font-semibold">Cliente</th>
                    <th className="pb-3 font-semibold">Plano</th>
                    <th className="pb-3 font-semibold">Mensalidade</th>
                    <th className="pb-3 font-semibold">Vencimento</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 text-right font-semibold">Acesso</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClients.map((client) => {
                    const status = getClientStatus(client);
                    const manuallyBlocked = client.manuallyBlocked;
                    const automaticallyBlocked = client.automaticallyBlocked;
                    return (
                      <tr
                        key={client.id}
                        className="border-t border-slate-100 dark:border-white/5"
                      >
                        <td className="py-4">
                          <p className="font-bold">{client.name}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {client.responsible?.email || client.billingEmail}
                          </p>
                        </td>
                        <td className="py-4 text-slate-500">
                          {client.subscription
                            ? `${client.subscription.plan.solutionName} · ${client.subscription.plan.name}`
                            : "Não vinculada"}
                        </td>
                        <td className="py-4">
                          {client.subscription
                            ? formatCurrency(
                                client.subscription.plan.amountCents,
                              )
                            : "—"}
                        </td>
                        <td className="py-4 text-slate-500">
                          {formatDate(
                            client.currentInvoice?.dueDate ||
                              client.subscription?.nextDueDate,
                          )}
                        </td>
                        <td className="py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex justify-end gap-2">
                            {!client.subscription &&
                              dashboard.plans.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedClient(client);
                                    setSubscriptionForm(
                                      emptySubscriptionForm(
                                        dashboard.plans[0]?.id,
                                      ),
                                    );
                                    setModal("subscription");
                                  }}
                                  className="inline-flex items-center gap-2 rounded-xl border border-sky-200 px-3 py-2 text-xs font-bold text-sky-700 dark:border-sky-500/20 dark:text-sky-300"
                                >
                                  <Icon name="card" className="h-4 w-4" />
                                  Configurar
                                </button>
                              )}
                            {manuallyBlocked ? (
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => changeBlock(client, false)}
                                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 dark:border-emerald-500/20 dark:text-emerald-300"
                              >
                                <Icon name="unlock" className="h-4 w-4" />
                                Desbloquear
                              </button>
                            ) : automaticallyBlocked ? (
                              <span className="inline-flex items-center gap-2 rounded-xl border border-amber-200 px-3 py-2 text-xs font-bold text-amber-700 dark:border-amber-500/20 dark:text-amber-300">
                                <Icon name="lock" className="h-4 w-4" />
                                Aguardando pagamento
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedClient(client);
                                  setModal("block");
                                }}
                                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 dark:border-rose-500/20 dark:text-rose-300"
                              >
                                <Icon name="lock" className="h-4 w-4" />
                                Bloquear
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filteredClients.length === 0 && (
              <p className="py-10 text-center text-sm text-slate-500">
                Nenhum cliente encontrado.
              </p>
            )}
          </section>

          <section className="mt-5 rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#0f1728]">
            <h2 className="text-lg font-black">Atividade recente</h2>
            <p className="mt-1 text-sm text-slate-500">
              Últimas ações administrativas registradas.
            </p>
            <div className="mt-5 space-y-4">
              {dashboard.activities.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Nenhuma atividade registrada.
                </p>
              ) : (
                dashboard.activities.map((activity) => (
                  <div key={activity.id} className="flex gap-3">
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-sky-500" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold">
                        {activityLabel(activity.action)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {activity.actor?.name || "Automação do sistema"}
                        {activity.actor?.email
                          ? ` · ${activity.actor.email}`
                          : ""}
                        {` · ${formatDateTime(activity.createdAt)}`}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </section>
      </div>

      {modal === "plan" && (
        <Modal
          title="Novo plano"
          description="Cadastre uma solução e sua modalidade comercial."
          onClose={closeModal}
        >
          <form onSubmit={createPlan} className="grid gap-4 sm:grid-cols-2">
            <Field label="Solução">
              <input
                required
                value={planForm.solutionName}
                onChange={(event) =>
                  setPlanForm({ ...planForm, solutionName: event.target.value })
                }
                className={inputClass}
                placeholder="SOS Jurídico"
              />
            </Field>
            <Field label="Nome do plano">
              <input
                required
                value={planForm.planName}
                onChange={(event) =>
                  setPlanForm({ ...planForm, planName: event.target.value })
                }
                className={inputClass}
                placeholder="Profissional"
              />
            </Field>
            <Field label="Valor em reais">
              <input
                required
                inputMode="decimal"
                value={planForm.amount}
                onChange={(event) =>
                  setPlanForm({ ...planForm, amount: event.target.value })
                }
                className={inputClass}
                placeholder="349,00"
              />
            </Field>
            <Field label="Periodicidade">
              <select
                value={planForm.periodicity}
                onChange={(event) =>
                  setPlanForm({ ...planForm, periodicity: event.target.value })
                }
                className={inputClass}
              >
                <option value="mensal">Mensal</option>
                <option value="trimestral">Trimestral</option>
                <option value="semestral">Semestral</option>
                <option value="anual">Anual</option>
              </select>
            </Field>
            <Field label="Descrição da solução" className="sm:col-span-2">
              <textarea
                value={planForm.solutionDescription}
                onChange={(event) =>
                  setPlanForm({
                    ...planForm,
                    solutionDescription: event.target.value,
                  })
                }
                className={inputClass}
                rows="3"
              />
            </Field>
            {message && (
              <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 sm:col-span-2 dark:bg-rose-500/10 dark:text-rose-300">
                {message}
              </p>
            )}
            <FormActions
              submitting={submitting}
              onCancel={closeModal}
              submitLabel="Criar plano"
            />
          </form>
        </Modal>
      )}

      {modal === "client" && (
        <Modal
          title="Novo cliente"
          description="Crie o acesso, a assinatura e a primeira cobrança."
          onClose={closeModal}
        >
          <form onSubmit={createCustomer} className="grid gap-4 sm:grid-cols-2">
            <Field label="Responsável">
              <input
                required
                value={clientForm.nome}
                onChange={(event) =>
                  setClientForm({ ...clientForm, nome: event.target.value })
                }
                className={inputClass}
              />
            </Field>
            <Field label="Empresa">
              <input
                required
                value={clientForm.empresa}
                onChange={(event) =>
                  setClientForm({ ...clientForm, empresa: event.target.value })
                }
                className={inputClass}
              />
            </Field>
            <Field label="E-mail">
              <input
                required
                type="email"
                value={clientForm.email}
                onChange={(event) =>
                  setClientForm({ ...clientForm, email: event.target.value })
                }
                className={inputClass}
              />
            </Field>
            <Field label="Telefone">
              <input
                value={clientForm.telefone}
                onChange={(event) =>
                  setClientForm({ ...clientForm, telefone: event.target.value })
                }
                className={inputClass}
              />
            </Field>
            <Field label="Senha inicial">
              <input
                required
                minLength="12"
                type="password"
                value={clientForm.senha}
                onChange={(event) =>
                  setClientForm({ ...clientForm, senha: event.target.value })
                }
                className={inputClass}
                placeholder="Mínimo de 12 caracteres"
              />
            </Field>
            <Field label="Plano">
              <select
                required
                value={clientForm.planoId}
                onChange={(event) =>
                  setClientForm({ ...clientForm, planoId: event.target.value })
                }
                className={inputClass}
              >
                <option value="">Selecione</option>
                {dashboard.plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.solution.name} · {plan.name} ·{" "}
                    {formatCurrency(plan.amountCents)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Início">
              <input
                required
                type="date"
                value={clientForm.inicioEm}
                onChange={(event) =>
                  setClientForm({ ...clientForm, inicioEm: event.target.value })
                }
                className={inputClass}
              />
            </Field>
            <Field label="Primeiro vencimento (dia 1 a 28)">
              <input
                required
                type="date"
                value={clientForm.primeiroVencimento}
                onChange={(event) =>
                  setClientForm({
                    ...clientForm,
                    primeiroVencimento: event.target.value,
                  })
                }
                className={inputClass}
              />
            </Field>
            <Field label="URL da solução" className="sm:col-span-2">
              <input
                type="url"
                value={clientForm.acessoUrl}
                onChange={(event) =>
                  setClientForm({
                    ...clientForm,
                    acessoUrl: event.target.value,
                  })
                }
                className={inputClass}
                placeholder="https://sistema-do-cliente.com.br"
              />
            </Field>
            {message && (
              <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 sm:col-span-2 dark:bg-rose-500/10 dark:text-rose-300">
                {message}
              </p>
            )}
            <FormActions
              submitting={submitting}
              onCancel={closeModal}
              submitLabel="Criar cliente"
            />
          </form>
        </Modal>
      )}

      {modal === "block" && selectedClient && (
        <Modal
          title={`Bloquear ${selectedClient.name}`}
          description="O cliente continuará vendo apenas a tela de bloqueio e a cobrança disponível."
          onClose={closeModal}
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              changeBlock(selectedClient, true, blockReason);
            }}
            className="space-y-4"
          >
            <Field label="Motivo do bloqueio">
              <textarea
                required
                minLength="3"
                value={blockReason}
                onChange={(event) => setBlockReason(event.target.value)}
                className={inputClass}
                rows="4"
                placeholder="Ex.: suspensão administrativa solicitada pela empresa."
              />
            </Field>
            {message && (
              <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                {message}
              </p>
            )}
            <FormActions
              submitting={submitting}
              onCancel={closeModal}
              submitLabel="Confirmar bloqueio"
            />
          </form>
        </Modal>
      )}

      {modal === "subscription" && selectedClient && (
        <Modal
          title={`Configurar assinatura de ${selectedClient.name}`}
          description="Vincule o plano e gere a primeira cobrança do cliente existente."
          onClose={closeModal}
        >
          <form
            onSubmit={configureSubscription}
            className="grid gap-4 sm:grid-cols-2"
          >
            <Field label="Plano" className="sm:col-span-2">
              <select
                required
                value={subscriptionForm.planId}
                onChange={(event) =>
                  setSubscriptionForm({
                    ...subscriptionForm,
                    planId: event.target.value,
                  })
                }
                className={inputClass}
              >
                <option value="">Selecione</option>
                {dashboard.plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.solution.name} · {plan.name} ·{" "}
                    {formatCurrency(plan.amountCents)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Início">
              <input
                required
                type="date"
                value={subscriptionForm.startDate}
                onChange={(event) =>
                  setSubscriptionForm({
                    ...subscriptionForm,
                    startDate: event.target.value,
                  })
                }
                className={inputClass}
              />
            </Field>
            <Field label="Primeiro vencimento (dia 1 a 28)">
              <input
                required
                type="date"
                value={subscriptionForm.firstDueDate}
                onChange={(event) =>
                  setSubscriptionForm({
                    ...subscriptionForm,
                    firstDueDate: event.target.value,
                  })
                }
                className={inputClass}
              />
            </Field>
            <Field label="URL da solução" className="sm:col-span-2">
              <input
                type="url"
                value={subscriptionForm.accessUrl}
                onChange={(event) =>
                  setSubscriptionForm({
                    ...subscriptionForm,
                    accessUrl: event.target.value,
                  })
                }
                className={inputClass}
                placeholder="https://sistema-do-cliente.com.br"
              />
            </Field>
            {message && (
              <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 sm:col-span-2 dark:bg-rose-500/10 dark:text-rose-300">
                {message}
              </p>
            )}
            <FormActions
              submitting={submitting}
              onCancel={closeModal}
              submitLabel="Criar assinatura"
            />
          </form>
        </Modal>
      )}
    </main>
  );
}

function FormActions({ submitting, onCancel, submitLabel }) {
  return (
    <div className="flex justify-end gap-3 sm:col-span-2">
      <button
        type="button"
        disabled={submitting}
        onClick={onCancel}
        className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold disabled:opacity-60 dark:border-white/10"
      >
        Cancelar
      </button>
      <button
        disabled={submitting}
        type="submit"
        className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white disabled:opacity-60 dark:bg-white dark:text-slate-950"
      >
        {submitting ? "Salvando..." : submitLabel}
      </button>
    </div>
  );
}
