"use client";

import { useState } from "react";
import {
    FaArrowRight,
    FaCheckCircle,
    FaClock,
    FaEnvelope,
    FaExclamationCircle,
    FaMapMarkerAlt,
    FaPhoneAlt,
    FaWhatsapp,
} from "react-icons/fa";

const INITIAL_FORM = {
    nome: "",
    empresa: "",
    email: "",
    telefone: "",
    mensagem: "",
};

const contactItems = [
    {
        icon: FaEnvelope,
        label: "E-mail",
        value: "sossoftwaresweb@gmail.com",
        href: "mailto:sossoftwaresweb@gmail.com",
    },
    {
        icon: FaPhoneAlt,
        label: "Telefone",
        value: "(31) 98112-2452",
        href: "tel:+5531981122452",
    },
    {
        icon: FaWhatsapp,
        label: "WhatsApp",
        value: "Atendimento rápido e direto",
        href: "https://wa.me/5531981122452",
        external: true,
    },
    {
        icon: FaMapMarkerAlt,
        label: "Atendimento",
        value: "Remoto para todo o Brasil",
    },
    {
        icon: FaClock,
        label: "Horário",
        value: "Segunda a sexta, das 8h às 18h",
    },
];

const fieldClass =
    "w-full rounded-2xl border border-slate-300 bg-white/80 px-4 py-3.5 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky-400";
const labelClass =
    "mb-2 block text-sm font-bold text-slate-800 dark:text-slate-200";

const eyebrowClass =
    "text-xl md:text-4xl font-extrabold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400";
const sectionTitleClass =
    "mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-[-0.04em] text-slate-950 sm:text-4xl lg:text-6xl dark:text-white";
const textLinkClass =
    "inline-flex items-center gap-2 font-bold text-slate-950 transition hover:gap-3 hover:text-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-white dark:hover:text-sky-400";


export default function Contato() {
    const [form, setForm] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState({ type: "idle", message: "" });

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));

        if (feedback.type !== "idle") {
            setFeedback({ type: "idle", message: "" });
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setLoading(true);
        setFeedback({ type: "idle", message: "" });

        try {
            const response = await fetch("/api/contato", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message ||
                    "Não foi possível enviar a mensagem. Tente novamente.",
                );
            }

            setForm(INITIAL_FORM);
            setFeedback({
                type: "success",
                message:
                    "Mensagem enviada. Em breve entraremos em contato com você.",
            });
        } catch (error) {
            console.error("Erro ao enviar contato:", error);
            setFeedback({
                type: "error",
                message:
                    error.message ||
                    "Ocorreu um erro durante o envio. Tente novamente mais tarde.",
            });
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="relative isolate overflow-clip bg-white text-slate-700 transition-colors duration-300 dark:bg-[#0b1020] dark:text-slate-300">
            <div className="pointer-events-none absolute left-1/2 top-10 -z-10 h-[36rem] w-[72rem] max-w-[100vw] -translate-x-1/2 rounded-full bg-sky-300/20 blur-3xl dark:bg-sky-500/10" aria-hidden="true" />

            <section className="mx-auto flex max-w-7xl items-center justify-center px-5 py-15 text-center sm:px-8 lg:px-10 lg:py-40">
                <div className="max-w-6xl items-center">
                    <p className={eyebrowClass}>Vamos conversar</p>
                    <h1 className="mt-5 text-5xl font-bold leading-[0.95] tracking-[-0.06em] text-slate-950 sm:text-6xl lg:text-8xl dark:text-white">
                        Conte o que sua empresa precisa.
                        <span className="text-sky-600 dark:text-sky-400">
                            {" "}Nós transformamos em software.
                        </span>
                    </h1>
                    <p className="mt-7 text-xl leading-8 text-slate-600 sm:text-2xl dark:text-slate-300">
                        Compartilhe sua ideia, desafio ou processo atual. Vamos
                        analisar o cenário e conversar sobre uma solução clara,
                        moderna e preparada para evoluir.
                    </p>
                    <a
                        className="mt-9 inline-flex min-h-13 items-center gap-3 rounded-full bg-sky-600 px-6 py-3 font-bold text-white shadow-lg shadow-sky-600/20 transition hover:-translate-y-0.5 hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                        href="#solicitar-orcamento"
                    >
                        Solicitar orçamento
                        <span aria-hidden="true">↓</span>
                    </a>
                </div>
            </section>

            <section
                className="md:mx-20 scroll-mt-36 px-5 pb-24 sm:px-8 lg:px-10 lg:pb-32"
                id="solicitar-orcamento"
                aria-labelledby="contact-title"
            >
                <div className="grid overflow-hidden rounded-[2rem] border-2 border-slate-300 bg-white shadow-2xl shadow-slate-950/[0.06] lg:grid-cols-[0.82fr_1.18fr] dark:border-white/10 dark:bg-[#0f1629] dark:shadow-black/20">
                    <aside className="relative overflow-hidden bg-white p-7 text-slate-950 sm:p-10 lg:p-12 dark:bg-[#0f1629] dark:text-white">
                        <div
                            className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl dark:bg-sky-500/20"
                            aria-hidden="true"
                        />

                        <div className="relative">
                            <p className="text-lg font-extrabold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-300">
                                Canais de atendimento
                            </p>

                            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-[-0.04em] text-slate-950 sm:text-4xl dark:text-white">
                                Vamos entender seu próximo projeto.
                            </h2>

                            <p className="mt-4 max-w-md leading-7 text-lg text-slate-600 dark:text-slate-300">
                                Utilize o formulário ou fale diretamente por um dos
                                nossos canais.
                            </p>

                            <ul className="mt-9 divide-y divide-slate-200 border-y border-slate-300 dark:divide-white/10 dark:border-white/10">
                                {contactItems.map((item) => {
                                    const Icon = item.icon;

                                    const content = (
                                        <>
                                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-600 dark:bg-white/10 dark:text-sky-300">
                                                <Icon />
                                            </span>

                                            <span className="min-w-0 flex-1">
                                                <strong className="block text-sm text-slate-950 dark:text-white">
                                                    {item.label}
                                                </strong>

                                                <small className="mt-0.5 block truncate text-lg text-slate-500 dark:text-slate-400">
                                                    {item.value}
                                                </small>
                                            </span>

                                            {item.href && (
                                                <FaArrowRight
                                                    className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-sky-600 dark:text-slate-500 dark:group-hover:text-sky-300"
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </>
                                    );

                                    return (
                                        <li key={item.label}>
                                            {item.href ? (
                                                <a
                                                    className="group flex items-center gap-4 py-5 outline-none focus-visible:text-sky-600 dark:focus-visible:text-sky-300"
                                                    href={item.href}
                                                    target={item.external ? "_blank" : undefined}
                                                    rel={item.external ? "noopener noreferrer" : undefined}
                                                >
                                                    {content}
                                                </a>
                                            ) : (
                                                <div className="flex items-center gap-4 py-5">
                                                    {content}
                                                </div>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>

                            <div className="mt-8 flex gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800 dark:border-emerald-300/15 dark:bg-emerald-400/10 dark:text-emerald-100">
                                <FaCheckCircle className="mt-1 shrink-0 text-emerald-500 dark:text-emerald-300" />

                                <p>
                                    Primeiro contato sem compromisso para entender o
                                    objetivo, o público e o momento do projeto.
                                </p>
                            </div>
                        </div>
                    </aside>

                    <div className="p-7 sm:p-10 lg:p-12">
                        <p className="text-lg font-extrabold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">
                            Solicite uma análise
                        </p>
                        <h2
                            className="mt-3 text-3xl font-bold tracking-[-0.04em] text-slate-950 sm:text-4xl dark:text-white"
                            id="contact-title"
                        >
                            Conte um pouco sobre sua ideia.
                        </h2>
                        <p className="text-lg mt-3 leading-7">
                            Quanto mais contexto você fornecer, melhor será nossa
                            primeira conversa.
                        </p>

                        <form className="mt-9 space-y-5" onSubmit={handleSubmit}>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass} htmlFor="nome">Nome</label>
                                    <input id="nome" className={fieldClass} type="text" name="nome" value={form.nome} onChange={handleChange} autoComplete="name" placeholder="Como podemos chamar você?" disabled={loading} required />
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="empresa">Empresa</label>
                                    <input id="empresa" className={fieldClass} type="text" name="empresa" value={form.empresa} onChange={handleChange} autoComplete="organization" placeholder="Nome da empresa (opcional)" disabled={loading} />
                                </div>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass} htmlFor="email">E-mail</label>
                                    <input id="email" className={fieldClass} type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" placeholder="voce@empresa.com.br" disabled={loading} required />
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="telefone">Telefone</label>
                                    <input id="telefone" className={fieldClass} type="tel" name="telefone" value={form.telefone} onChange={handleChange} autoComplete="tel" inputMode="tel" placeholder="(00) 00000-0000" disabled={loading} />
                                </div>
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="mensagem">Como podemos ajudar?</label>
                                <textarea id="mensagem" className={`${fieldClass} min-h-40 resize-y`} rows={7} name="mensagem" value={form.mensagem} onChange={handleChange} placeholder="Descreva o projeto, problema ou processo que deseja melhorar." minLength={10} disabled={loading} required />
                            </div>

                            {feedback.type !== "idle" && (
                                <div
                                    className={`flex items-start gap-3 rounded-2xl border p-4 text-sm leading-6 ${feedback.type === "success"
                                        ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-200"
                                        : "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200"
                                        }`}
                                    role={feedback.type === "error" ? "alert" : "status"}
                                >
                                    {feedback.type === "success" ? <FaCheckCircle className="mt-1 shrink-0" /> : <FaExclamationCircle className="mt-1 shrink-0" />}
                                    <span>{feedback.message}</span>
                                </div>
                            )}

                            <button
                                className="inline-flex min-h-13 w-full items-center justify-center gap-3 rounded-full bg-sky-600 px-6 py-3 font-bold text-white shadow-lg shadow-sky-600/20 transition hover:-translate-y-0.5 hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto"
                                type="submit"
                                disabled={loading}
                            >
                                {loading ? "Enviando mensagem..." : "Enviar mensagem"}
                                {!loading && <FaArrowRight aria-hidden="true" />}
                            </button>
                            <p className="text-lg leading-5 text-slate-500 dark:text-slate-400">
                                Seus dados serão utilizados somente para responder ao seu contato.
                            </p>
                        </form>
                    </div>
                </div>
            </section>

            <section className="border-t border-slate-300 bg-slate-50/80 px-5 py-20 text-center dark:border-white/10 dark:bg-white/[0.025]">
                <p className={eyebrowClass}>Próximo passo</p>
                <h2 className="mx-auto mt-4 text-3xl font-bold tracking-[-0.04em] text-slate-950 sm:text-5xl dark:text-white">Uma boa solução começa entendendo o problema com clareza.</h2>
                <p className="mx-auto mt-5 leading-7">Conte seu cenário atual. A partir dele, podemos definir a melhor forma de avançar.</p>
            </section>
        </main>
    );
}