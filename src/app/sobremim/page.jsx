import Link from "next/link";
import {
    FaArrowRight,
    FaCheckCircle,
    FaCode,
    FaLightbulb,
    FaLayerGroup,
    FaRocket,
} from "react-icons/fa";

import ImagemSvgMascara from "@/components/ImagemSvgMascara";

const values = [
    {
        icon: FaLightbulb,
        title: "Clareza antes do código",
        description:
            "Entender o problema e o objetivo do negócio orienta cada decisão do projeto.",
    },
    {
        icon: FaLayerGroup,
        title: "Estrutura para evoluir",
        description:
            "Soluções organizadas para facilitar manutenção, crescimento e novos recursos.",
    },
    {
        icon: FaRocket,
        title: "Entrega com propósito",
        description:
            "Tecnologia, experiência visual e resultado trabalhando na mesma direção.",
    },
];

const capabilities = [
    "Sites e landing pages",
    "Sistemas web e plataformas SaaS",
    "Aplicações responsivas",
    "APIs e integrações",
    "Bancos de dados",
    "Evolução contínua de produtos",
];

export default function SobreMim() {
    return (
        <main className="relative isolate overflow-hidden bg-white text-slate-700 transition-colors duration-300 dark:bg-[#0b1020] dark:text-slate-300">
            <div className="pointer-events-none absolute left-[-12rem] top-20 -z-10 h-[34rem] w-[34rem] rounded-full bg-sky-300/25 blur-3xl dark:bg-sky-500/10" aria-hidden="true" />
            <div className="pointer-events-none absolute right-[-12rem] top-[42rem] -z-10 h-[32rem] w-[32rem] rounded-full bg-violet-300/20 blur-3xl dark:bg-violet-500/10" aria-hidden="true" />

            <section className="mx-auto grid min-h-[78svh] max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:py-40">
                <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">Sobre a SOS Softwares</p>
                    <h1 className="mt-5 text-5xl font-bold leading-[0.95] tracking-[-0.06em] text-slate-950 sm:text-6xl lg:text-7xl dark:text-white">
                        Tecnologia construída com
                        <span className="text-sky-600 dark:text-sky-400"> visão de produto.</span>
                    </h1>
                    <p className="mt-7 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-300">
                        A SOS Softwares nasceu para transformar necessidades reais em produtos digitais claros, seguros e preparados para evoluir.
                    </p>
                    <div className="mt-9 flex flex-wrap gap-3">
                        <Link className="inline-flex min-h-13 items-center gap-3 rounded-full bg-sky-600 px-6 py-3 font-bold text-white shadow-lg shadow-sky-600/20 transition hover:-translate-y-0.5 hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500" href="/contato">Conversar sobre um projeto<FaArrowRight aria-hidden="true" /></Link>
                        <Link className="inline-flex min-h-13 items-center gap-3 rounded-full border border-slate-300 bg-white/70 px-6 py-3 font-bold text-slate-900 backdrop-blur transition hover:border-sky-500 hover:text-sky-600 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-sky-400 dark:hover:text-sky-400" href="/portfolio">Ver trabalhos<span aria-hidden="true">↗</span></Link>
                    </div>
                </div>

                <div className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-[2rem] border border-slate-300 bg-slate-50/80 shadow-2xl shadow-slate-950/10 dark:border-white/10 dark:bg-white/[0.035] dark:shadow-black/25">
                    <div className="absolute inset-12 rounded-full bg-sky-300/25 blur-3xl dark:bg-sky-500/15" aria-hidden="true" />
                    <div className="relative"><ImagemSvgMascara /></div>
                    <div className="absolute bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-slate-300 bg-white/90 p-4 shadow-lg backdrop-blur dark:border-white/10 dark:bg-slate-900/90">
                        <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400"><FaCode /></span>
                        <span className="flex flex-col"><small className="text-xs text-slate-500 dark:text-slate-400">Foco</small><strong className="text-sm text-slate-950 dark:text-white">Soluções completas</strong></span>
                    </div>
                </div>
            </section>

            <section className="border-y border-slate-300 bg-slate-50/80 py-24 dark:border-white/10 dark:bg-white/[0.025]">
                <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:px-10">
                    <div>
                        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">Como trabalhamos</p>
                        <h2 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-[-0.04em] text-slate-950 sm:text-5xl dark:text-white">Do entendimento do problema à evolução do produto.</h2>
                    </div>
                    <div className="space-y-5 text-base leading-8 lg:pt-7">
                        <p>O trabalho começou com foco em frontend e evoluiu para o desenvolvimento fullstack, reunindo interfaces, APIs, bancos de dados e arquitetura em uma visão única do produto.</p>
                        <p>Hoje, essa experiência é aplicada na construção de sites, sistemas e plataformas SaaS voltados a profissionais e empresas que precisam organizar processos e crescer com tecnologia.</p>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:px-10 lg:py-32">
                <div className="grid gap-4 md:grid-cols-3">
                    {values.map((value) => {
                        const Icon = value.icon;
                        return (
                            <article className="group rounded-3xl border border-slate-300 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-sky-300 hover:shadow-xl hover:shadow-slate-950/5 dark:border-white/10 dark:bg-white/[0.035] dark:hover:border-sky-400/40" key={value.title}>
                                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-100 text-lg text-sky-600 transition group-hover:bg-sky-600 group-hover:text-white dark:bg-sky-400/10 dark:text-sky-400"><Icon /></span>
                                <h2 className="mt-7 text-xl font-bold text-slate-950 dark:text-white">{value.title}</h2>
                                <p className="mt-3 leading-7">{value.description}</p>
                            </article>
                        );
                    })}
                </div>
            </section>

            <section className="mx-auto grid max-w-7xl gap-12 px-5 pb-24 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-10 lg:pb-32">
                <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">Capacidades</p>
                    <h2 className="mt-3 text-3xl font-bold leading-tight tracking-[-0.04em] text-slate-950 sm:text-5xl dark:text-white">Uma base técnica completa para diferentes desafios.</h2>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                    {capabilities.map((capability) => (
                        <div className="flex items-center gap-3 rounded-2xl border border-slate-300 bg-white p-5 font-semibold text-slate-900 dark:border-white/10 dark:bg-white/[0.035] dark:text-white" key={capability}>
                            <FaCheckCircle className="shrink-0 text-sky-600 dark:text-sky-400" />
                            {capability}
                        </div>
                    ))}
                </div>
            </section>

            <section className="border-t border-slate-300 bg-slate-50/80 px-5 py-24 text-center dark:border-white/10 dark:bg-white/[0.025]">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">Próximo projeto</p>
                <h2 className="mx-auto mt-4 max-w-4xl text-3xl font-bold tracking-[-0.04em] text-slate-950 sm:text-5xl dark:text-white">Vamos transformar uma necessidade real em uma solução bem construída.</h2>
                <Link className="mt-8 inline-flex min-h-13 items-center gap-3 rounded-full bg-sky-600 px-6 py-3 font-bold text-white shadow-lg shadow-sky-600/20 transition hover:-translate-y-0.5 hover:bg-sky-500" href="/contato">Iniciar uma conversa<FaArrowRight aria-hidden="true" /></Link>
            </section>
        </main>
    );
}