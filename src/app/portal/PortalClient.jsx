"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

const STATUS_LABELS = {
  aberta: "Em aberto",
  ativa: "Ativa",
  cancelada: "Cancelada",
  estornada: "Estornada",
  inadimplente: "Inadimplente",
  paga: "Paga",
  pendente: "Pendente",
  suspensa: "Suspensa",
  teste: "Em teste",
  vencida: "Vencida",
};

const STATUS_CLASSES = {
  aberta: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  ativa:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
  cancelada: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
  inadimplente:
    "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
  paga: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
  pendente:
    "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  suspensa: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
  teste: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
  vencida: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
};

const PAYABLE_STATUSES = new Set(["aberta", "vencida"]);

function Icon({ name, className = "h-5 w-5" }) {
  const paths = {
    card: "M3 5h18v14H3zM3 9h18M7 15h3",
    check: "m5 12 4 4L19 6",
    clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-15v5l3 2",
    close: "M18 6 6 18M6 6l12 12",
    external: "M14 3h7v7M10 14 21 3M21 14v7H3V3h7",
    home: "M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10.5Z",
    lock: "M6 10V7a6 6 0 0 1 12 0v3M5 10h14v12H5z",
    logout: "M10 17l5-5-5-5M15 12H3M14 3h7v18h-7",
    support: "M4 13a8 8 0 0 1 16 0M4 13v5h4v-6H4M20 13v5h-4v-6h4M8 21h8",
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
  if (amountCents === null || amountCents === undefined) return "A definir";

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(amountCents / 100);
}

function formatDate(value) {
  if (!value) return "A definir";

  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(
    new Date(`${value}T12:00:00Z`),
  );
}

function getStatusLabel(status) {
  return STATUS_LABELS[status] ?? status ?? "Não informado";
}

function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_CLASSES[status] ?? "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300"}`}
    >
      {getStatusLabel(status)}
    </span>
  );
}

function PaymentButton({ invoice, label = "Pagar com Mercado Pago" }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!PAYABLE_STATUSES.has(invoice.status)) return null;

  if (invoice.paymentUrl) {
    return (
      <a
        href={invoice.paymentUrl}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-center text-sm font-bold text-white dark:bg-white dark:text-slate-950"
      >
        {label}
        <Icon name="external" className="h-4 w-4" />
      </a>
    );
  }

  async function startCheckout() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/portal/faturas/${invoice.id}/checkout`,
        { method: "POST" },
      );
      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.checkoutUrl) {
        throw new Error(data?.message || "Não foi possível abrir o pagamento.");
      }

      window.location.assign(data.checkoutUrl);
    } catch (checkoutError) {
      setError(checkoutError.message);
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={startCheckout}
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60 dark:bg-white dark:text-slate-950"
      >
        {loading ? "Gerando cobrança..." : label}
        {!loading && <Icon name="external" className="h-4 w-4" />}
      </button>
      {error && (
        <p className="mt-2 text-center text-xs font-semibold text-rose-600 dark:text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}

function InvoiceModal({ invoice, onClose }) {
  if (!invoice) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        className="w-full max-w-xl rounded-[1.75rem] border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#101827]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 p-6 dark:border-white/10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-sky-600">
              Detalhes da cobrança
            </p>
            <h2 className="mt-1 text-xl font-black">{invoice.description}</h2>
            <p className="mt-1 text-sm text-slate-500">
              Vencimento em {formatDate(invoice.dueDate)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
            aria-label="Fechar detalhes"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 p-5 dark:bg-white/5">
            <div>
              <p className="text-sm text-slate-500">Valor</p>
              <p className="mt-1 text-2xl font-black">
                {formatCurrency(invoice.amountCents)}
              </p>
            </div>
            <StatusBadge status={invoice.status} />
          </div>

          {PAYABLE_STATUSES.has(invoice.status) && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-5 text-sm leading-6 text-sky-900 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-200">
              <p className="font-black">Como realizar o pagamento</p>
              <p className="mt-1">
                Abra a cobrança abaixo e escolha Pix, cartão ou outra opção
                disponível. A situação será atualizada após a confirmação do
                pagamento.
              </p>
            </div>
          )}

          {PAYABLE_STATUSES.has(invoice.status) ? (
            <PaymentButton invoice={invoice} />
          ) : invoice.status !== "paga" ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500 dark:border-white/15">
              Esta cobrança não está disponível para pagamento online.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function BlockedNotice({ portal, onLogout }) {
  const currentInvoice = portal.invoices.find(
    (invoice) => invoice.id === portal.currentInvoiceId,
  );

  return (
    <main className="grid min-h-screen place-items-center bg-[#f4f7fb] px-4 py-10 text-slate-900 dark:bg-[#090f1c] dark:text-white">
      <section className="w-full max-w-2xl rounded-[2rem] border border-rose-200 bg-white p-7 shadow-2xl shadow-slate-950/10 sm:p-10 dark:border-rose-500/20 dark:bg-[#0f1728]">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
          <Icon name="lock" className="h-7 w-7" />
        </span>
        <p className="mt-6 text-xs font-black uppercase tracking-[.2em] text-rose-600 dark:text-rose-300">
          Acesso bloqueado
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">
          O portal de {portal.company.name} está temporariamente indisponível.
        </h1>
        <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">
          {portal.access.reason ||
            "Procure a SOS Softwares para confirmar ou regularizar a situação desta conta."}
        </p>

        {currentInvoice && currentInvoice.status !== "paga" && (
          <div className="mt-7 rounded-2xl bg-slate-50 p-5 dark:bg-white/5">
            <p className="text-sm font-bold">Cobrança atual</p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-2xl font-black">
                  {formatCurrency(currentInvoice.amountCents)}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Vencimento: {formatDate(currentInvoice.dueDate)}
                </p>
              </div>
              <div className="sm:min-w-56">
                <PaymentButton
                  invoice={currentInvoice}
                  label="Regularizar pagamento"
                />
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href="/contato"
            className="rounded-xl bg-sky-600 px-5 py-3 text-center text-sm font-bold text-white"
          >
            Falar com o suporte
          </a>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold dark:border-white/10"
          >
            <Icon name="logout" className="h-4 w-4" />
            Sair da conta
          </button>
        </div>
      </section>
    </main>
  );
}

export default function PortalClient({ portal }) {
  const router = useRouter();
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const currentInvoice = useMemo(
    () =>
      portal.invoices.find(
        (invoice) => invoice.id === portal.currentInvoiceId,
      ) ?? null,
    [portal.currentInvoiceId, portal.invoices],
  );

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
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

  if (portal.access.blocked)
    return <BlockedNotice portal={portal} onLogout={logout} />;

  const firstName = portal.customer.name?.split(" ")?.[0] || "cliente";
  const subscriptionStatus = portal.subscription?.status ?? "pendente";

  return (
    <main className="min-h-screen bg-[#f4f7fb] text-slate-900 dark:bg-[#090f1c] dark:text-white">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-[#0d1423]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-950 text-xs font-black text-white dark:bg-white dark:text-slate-950">
              SOS
            </div>
            <div>
              <p className="font-black">SOS Softwares</p>
              <p className="text-[11px] text-slate-500">Portal do cliente</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            disabled={loggingOut}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold disabled:opacity-60 dark:border-white/10"
          >
            <Icon name="logout" className="h-4 w-4" />
            <span className="hidden sm:inline">
              {loggingOut ? "Saindo..." : "Sair"}
            </span>
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <section className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-7 text-white shadow-2xl shadow-slate-950/10 sm:p-9 lg:p-10 dark:bg-[#111c30]">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1.45fr_.7fr] lg:items-end">
            <div>
              <p className="text-sm font-semibold text-sky-300">
                Olá, {firstName}.
              </p>
              <h1 className="mt-3 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">
                Sua operação com a SOS Softwares, em um só lugar.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300">
                Acompanhe sua assinatura, cobranças e o acesso à solução
                contratada.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
              <p className="text-xs font-bold uppercase tracking-[.18em] text-slate-400">
                Status da assinatura
              </p>
              <div className="mt-3 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <p className="font-bold">
                  {getStatusLabel(subscriptionStatus)}
                </p>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Empresa: {portal.company.name}
              </p>
            </div>
          </div>
        </section>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <SummaryCard
            icon="home"
            label="Plano atual"
            value={portal.subscription?.plan.name || "Aguardando configuração"}
            detail={
              portal.subscription?.plan.solution.name ||
              "Nenhuma solução vinculada"
            }
          />
          <SummaryCard
            icon="clock"
            label="Próximo vencimento"
            value={formatDate(
              currentInvoice?.dueDate || portal.subscription?.nextDueDate,
            )}
          />
          <SummaryCard
            icon="card"
            label="Valor da assinatura"
            value={formatCurrency(
              currentInvoice?.amountCents ??
                portal.subscription?.plan.amountCents,
            )}
          />
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
          <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#0f1728]">
            <h2 className="text-lg font-black">Histórico de pagamentos</h2>
            <p className="mt-1 text-sm text-slate-500">
              Situação real das cobranças vinculadas à sua empresa.
            </p>
            <div className="mt-5 space-y-3">
              {portal.invoices.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 p-6 text-center dark:bg-white/[0.03]">
                  <p className="text-sm font-bold">
                    Nenhuma cobrança encontrada.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Quando uma fatura for gerada, ela aparecerá aqui.
                  </p>
                </div>
              ) : (
                portal.invoices.map((invoice) => (
                  <button
                    key={invoice.id}
                    type="button"
                    onClick={() => setSelectedInvoice(invoice)}
                    className="flex w-full items-center gap-4 rounded-2xl border border-slate-100 p-4 text-left transition hover:border-slate-300 dark:border-white/5 dark:hover:border-white/15"
                  >
                    <span
                      className={`grid h-10 w-10 place-items-center rounded-xl ${invoice.status === "paga" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10" : "bg-amber-50 text-amber-600 dark:bg-amber-500/10"}`}
                    >
                      <Icon
                        name={invoice.status === "paga" ? "check" : "clock"}
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">
                        {invoice.description}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatCurrency(invoice.amountCents)} · vencimento{" "}
                        {formatDate(invoice.dueDate)}
                      </p>
                    </div>
                    <StatusBadge status={invoice.status} />
                  </button>
                ))
              )}
            </div>
          </section>

          <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#0f1728]">
            <h2 className="text-lg font-black">Minha solução</h2>
            <p className="mt-1 text-sm text-slate-500">
              Acesso protegido ao sistema contratado.
            </p>
            <div className="mt-5 rounded-2xl bg-slate-50 p-5 dark:bg-white/[0.03]">
              <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-400">
                Solução
              </p>
              <p className="mt-2 text-lg font-black">
                {portal.subscription?.plan.solution.name || "Não vinculada"}
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {portal.subscription?.plan.solution.description ||
                  "A administração ainda está configurando a solução desta conta."}
              </p>
            </div>
            {portal.subscription?.accessUrl ? (
              <a
                href={portal.subscription.accessUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white dark:bg-white dark:text-slate-950"
              >
                Acessar minha solução
                <Icon name="external" className="h-4 w-4" />
              </a>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500 dark:border-white/15">
                O endereço de acesso ainda não foi configurado.
              </p>
            )}
            <a
              href="/contato"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold dark:border-white/10"
            >
              <Icon name="support" className="h-4 w-4" />
              Falar com o suporte
            </a>
          </section>
        </div>
      </div>

      <InvoiceModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />
    </main>
  );
}

function SummaryCard({ icon, label, value, detail }) {
  return (
    <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0f1728]">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/10">
        <Icon name={icon} />
      </span>
      <p className="mt-5 text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-black">{value}</p>
      {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
    </div>
  );
}
