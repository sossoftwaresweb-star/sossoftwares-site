import Image from "next/image";
import Link from "next/link";
import {
    FaArrowRight,
    FaCheckCircle,
    FaCode,
    FaCogs,
    FaComments,
    FaGlobe,
    FaLaptopCode,
    FaMobileAlt,
    FaRocket,
    FaShieldAlt,
} from "react-icons/fa";

import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
    title: "Desenvolvimento de Software Sob Medida | SOS Softwares",
    description:
        "Criamos sistemas web, aplicativos e plataformas digitais sob medida para automatizar processos e acelerar o crescimento de empresas.",
    path: "/",
    absoluteTitle: true,
});

const principles = [
    {
        icon: FaRocket,
        title: "Performance",
        description: "Experiências rápidas, responsivas e preparadas para crescer.",
    },
    {
        icon: FaShieldAlt,
        title: "Segurança",
        description: "Estruturas pensadas para proteger dados e operações.",
    },
    {
        icon: FaCode,
        title: "Evolução",
        description: "Código organizado para facilitar manutenção e novos recursos.",
    },
];

const differentials = [
    "Arquitetura moderna",
    "Experiência responsiva",
    "Segurança desde a base",
    "Design alinhado ao negócio",
    "Estrutura escalável",
    "Comunicação durante o projeto",
];

const eyebrowClass =
    "text-lg md:text-4xl font-extrabold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400";
const sectionTitleClass =
    "mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-[-0.04em] text-slate-950 sm:text-4xl lg:text-6xl dark:text-white";
const textLinkClass =
    "inline-flex items-center gap-2 font-bold text-slate-950 transition hover:gap-3 hover:text-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-white dark:hover:text-sky-400";

export default function Home() {
    return (
        <main className="relative isolate overflow-hidden bg-white text-slate-700 transition-colors duration-300 dark:bg-[#0b1020] dark:text-slate-300 space-y-10 md:space-y-15">
            <div
                className="pointer-events-none absolute left-[-12rem] top-24 -z-10 h-[34rem] w-[34rem] rounded-full bg-sky-300/25 blur-3xl dark:bg-sky-500/10"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute right-[-15rem] top-[45rem] -z-10 h-[38rem] w-[38rem] rounded-full bg-violet-300/20 blur-3xl dark:bg-violet-500/10"
                aria-hidden="true"
            />

            <section className="flex w-full flex-col gap-5 px-5 sm:px-8 lg:px-20 py-5 lg:py-10 lg:flex-row lg:items-center">
                <div className="w-full lg:w-[55%]">
                    <p className={eyebrowClass}>Software que move negócios</p>
                    <h1 className="mt-5 text-5xl font-bold leading-[0.95] tracking-[-0.065em] text-slate-950 sm:text-6xl lg:text-7xl xl:text-8xl dark:text-white">
                        Tecnologia para transformar processos
                        <span className="text-sky-600 dark:text-sky-400">
                            {" "}e acelerar negócios.
                        </span>
                    </h1>

                    <p className="mt-7 text-xl leading-8 text-slate-600 sm:text-2xl dark:text-slate-300">
                        Criamos sites, sistemas, aplicativos e plataformas que unem
                        estratégia, experiência visual e tecnologia para resolver
                        problemas reais.
                    </p>

                    <div className="mt-9 flex flex-nowrap justify-center gap-3">
                        <Link
                            href="/contato"
                            className="inline-flex min-h-13 items-center gap-3 rounded-full bg-sky-600 px-6 py-3 font-bold text-white shadow-lg shadow-sky-600/20 transition hover:-translate-y-0.5 hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:ring-offset-[#0b1020]"
                        >
                            Solicitar uma análise
                            <FaArrowRight aria-hidden="true" />
                        </Link>
                        <Link
                            href="/portfolio"
                            className="inline-flex min-h-13 items-center gap-3 rounded-full border border-slate-300 bg-white/70 px-6 py-3 font-bold text-slate-900 backdrop-blur transition hover:-translate-y-0.5 hover:border-sky-500 hover:text-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-sky-400 dark:hover:text-sky-400"
                        >
                            Ver portfólio
                            <span aria-hidden="true">↗</span>
                        </Link>
                    </div>

                    <ul className="mt-8 flex flex-col gap-3 text-lg font-semibold sm:flex-row sm:gap-6 justify-center">
                        <li className="flex items-center gap-2">
                            <FaCheckCircle className="text-sky-600 dark:text-sky-400" />
                            Soluções personalizadas
                        </li>
                        <li className="flex items-center gap-2">
                            <FaCheckCircle className="text-sky-600 dark:text-sky-400" />
                            Atendimento em todo o Brasil
                        </li>
                    </ul>
                </div>

                <div className="w-full lg:w-[45%]">
                    <div
                        className="absolute inset-10 -z-10 rounded-full bg-sky-400/25 blur-3xl dark:bg-sky-500/15"
                        aria-hidden="true"
                    />
                    <div className="overflow-hidden rounded-[1.6rem] border border-slate-300 bg-white shadow-2xl shadow-slate-950/15 dark:border-white/10 dark:bg-slate-900 dark:shadow-black/40">
                        <div className="relative aspect-[16/10] bg-slate-100 dark:bg-slate-950">
                            <Image
                                src="/sos-capa.png"
                                alt="Apresentação visual da SOS Softwares"
                                fill
                                sizes="(max-width: 1024px) 92vw, 52vw"
                                className="object-cover"
                                preload
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-5 md:mx-30 grid gap-px overflow-hidden rounded-3xl border border-gray-300 bg-slate-300 sm:grid-cols-3 dark:border-white/10 dark:bg-white/10" aria-label="Nossos princípios">
                {principles.map((principle) => {
                    const Icon = principle.icon;
                    return (
                        <article className="flex gap-4 bg-white p-6 sm:p-8 dark:bg-[#0f1629]" key={principle.title}>
                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400"><Icon /></span>
                            <div>
                                <h2 className="font-bold text-slate-950 dark:text-white">{principle.title}</h2>
                                <p className="mt-1 text-lg leading-6">{principle.description}</p>
                            </div>
                        </article>
                    );
                })}
            </section>

            <section className="border-y rounded-xl border-gray-300 bg-slate-50/80 py-20 dark:border-white/10 dark:bg-white/[0.025] mx-5 md:mx-15">
                <div className="px-5 sm:px-8 lg:px-10">
                    <p className={eyebrowClass}>Por que escolher a SOS</p>
                    <h2 className={sectionTitleClass}>Construção responsável do primeiro contato à evolução.</h2>
                    <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {differentials.map((item) => (
                            <div className="flex items-center gap-3 rounded-2xl border border-slate-300 bg-white p-5 font-semibold text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-white" key={item}><FaCheckCircle className="shrink-0 text-sky-600 dark:text-sky-400" /><span>{item}</span></div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
                <div className="relative overflow-hidden rounded-[2rem] border border-slate-300 bg-white px-6 py-16 text-center text-slate-950 shadow-xl shadow-slate-950/5 sm:px-10 lg:py-24 dark:border-white/10 dark:bg-[#0f1629] dark:text-white dark:shadow-2xl dark:shadow-slate-950/20">
                    <div
                        className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-sky-500/10 blur-3xl dark:bg-sky-500/25"
                        aria-hidden="true"
                    />

                    <div className="relative mx-auto max-w-3xl">
                        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-sky-50 text-xl text-sky-600 dark:bg-white/10 dark:text-sky-300">
                            <FaComments />
                        </span>

                        <p className="mt-7 text-lg font-extrabold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-300">
                            Vamos conversar?
                        </p>

                        <h2 className="mt-4 text-3xl font-bold leading-tight tracking-[-0.04em] text-slate-950 sm:text-5xl dark:text-white">
                            Seu próximo software pode começar com uma boa conversa.
                        </h2>

                        <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-600 dark:text-slate-300">
                            Conte o desafio atual da sua empresa e descubra como uma
                            solução digital pode ajudar.
                        </p>

                        <Link
                            className="mt-8 inline-flex min-h-13 items-center gap-3 rounded-full bg-sky-500 px-6 py-3 font-bold text-white transition hover:-translate-y-0.5 hover:bg-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                            href="/contato"
                        >
                            Solicitar uma análise
                            <FaArrowRight aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}