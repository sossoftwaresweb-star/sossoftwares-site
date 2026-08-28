import Link from "next/link";
import { notFound } from "next/navigation";

const RESULTS = {
  sucesso: {
    eyebrow: "Pagamento enviado",
    title: "O Mercado Pago recebeu seu pagamento.",
    description:
      "A cobrança será atualizada no portal assim que a confirmação for processada.",
    badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
    symbol: "✓",
  },
  pendente: {
    eyebrow: "Pagamento em análise",
    title: "Seu pagamento ainda está pendente.",
    description:
      "Alguns meios de pagamento precisam de mais tempo. Você pode acompanhar a situação no portal.",
    badge: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
    symbol: "…",
  },
  erro: {
    eyebrow: "Pagamento não concluído",
    title: "Não foi possível finalizar o pagamento.",
    description:
      "Volte ao portal para tentar novamente ou fale com a SOS Softwares se precisar de ajuda.",
    badge: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
    symbol: "!",
  },
};

export default async function PaymentResultPage({ params }) {
  const { resultado } = await params;
  const result = RESULTS[resultado];

  if (!result) notFound();

  return (
    <main className="grid min-h-screen place-items-center bg-[#f4f7fb] px-4 py-10 text-slate-900 dark:bg-[#090f1c] dark:text-white">
      <section className="w-full max-w-xl rounded-[2rem] border border-slate-200 bg-white p-7 text-center shadow-2xl shadow-slate-950/10 sm:p-10 dark:border-white/10 dark:bg-[#0f1728]">
        <span
          className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl text-2xl font-black ${result.badge}`}
          aria-hidden="true"
        >
          {result.symbol}
        </span>
        <p className="mt-6 text-xs font-black uppercase tracking-[.2em] text-sky-600 dark:text-sky-300">
          {result.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">
          {result.title}
        </h1>
        <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">
          {result.description}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/portal"
            className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white dark:bg-white dark:text-slate-950"
          >
            Voltar ao portal
          </Link>
          <Link
            href="/contato"
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold dark:border-white/10"
          >
            Falar com o suporte
          </Link>
        </div>
      </section>
    </main>
  );
}
