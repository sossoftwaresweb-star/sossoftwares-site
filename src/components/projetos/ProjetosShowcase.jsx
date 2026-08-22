"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { cubeFaces } from "../../data/cubeFaces";
import ModalProjetos from "../ModalProjetos";

const ACCENTS = [
    "#38bdf8",
    "#a78bfa",
    "#34d399",
    "#fb923c",
    "#f472b6",
    "#facc15",
];

function getTechnologies(techs = {}) {
    return [...new Set(Object.values(techs).flat())].slice(0, 5);
}

const eyebrowClass =
    "text-xl md:text-4xl font-extrabold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400";
const sectionTitleClass =
    "mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-[-0.04em] text-slate-950 sm:text-4xl lg:text-6xl dark:text-white";
const textLinkClass =
    "inline-flex items-center gap-2 font-bold text-slate-950 transition hover:gap-3 hover:text-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-white dark:hover:text-sky-400";

export default function ProjetosShowcase() {
    const [selectedProject, setSelectedProject] = useState(null);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        if (!selectedProject) return undefined;

        const previousOverflow = document.body.style.overflow;

        function closeWithEscape(event) {
            if (event.key === "Escape") setSelectedProject(null);
        }

        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", closeWithEscape);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", closeWithEscape);
        };
    }, [selectedProject]);

    return (
        <main className="relative isolate overflow-clip bg-white text-slate-700 transition-colors duration-300 dark:bg-[#0b1020] dark:text-slate-300">
            <div className="pointer-events-none absolute left-1/2 top-10 -z-10 h-[36rem] w-[72rem] max-w-[100vw] -translate-x-1/2 rounded-full bg-sky-300/20 blur-3xl dark:bg-sky-500/10" aria-hidden="true" />

            <section className="mx-auto flex max-w-7xl items-center justify-center px-5 py-15 text-center sm:px-8 lg:px-10 lg:py-40">
                <div className="max-w-6xl">
                    <p className={eyebrowClass}>Projetos selecionados</p>
                    <h1 className="mt-5 text-5xl font-bold leading-[0.95] tracking-[-0.065em] text-slate-950 sm:text-6xl lg:text-7xl xl:text-8xl dark:text-white">
                        Software criado para transformar
                        <span className="text-sky-600 dark:text-sky-400"> rotinas em resultados.</span>
                    </h1>
                    <p className="mt-7 text-xl leading-8 text-slate-600 sm:text-2xl dark:text-slate-300">
                        Conheça soluções digitais desenvolvidas para simplificar processos, organizar negócios e criar novas oportunidades.
                    </p>
                    <a className="mt-9 inline-flex min-h-13 items-center gap-3 rounded-full border border-slate-300 bg-white/70 px-6 py-3 font-bold text-slate-900 backdrop-blur transition hover:-translate-y-0.5 hover:border-sky-500 hover:text-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-sky-400 dark:hover:text-sky-400" href="#projetos-showcase">Explorar projetos<span aria-hidden="true">↓</span></a>
                </div>
            </section>

            <section className="mx-auto max-w-[92rem] scroll-mt-24 px-4 pb-10 pt-20 sm:px-8 lg:px-12" id="projetos-showcase" aria-labelledby="projects-title">

                <div className="relative pb-[12vh]">
                    {cubeFaces.map((item, index) => {
                        const project = item.project;
                        const technologies = getTechnologies(project.techs);
                        const mainImage = item.image || project.img;
                        const detailImage = project.images?.[1] || project.images?.[0] || null;
                        const accent = ACCENTS[index % ACCENTS.length];

                        return (
                            <article className="sticky min-h-[calc(100svh-6.25rem)] pb-[10vh]" key={`${item.title}-${project.title}`} style={{ top: `${6.25 + index * 0.65}rem` }}>
                                <motion.div
                                    className="relative isolate grid min-h-[min(72svh,48rem)] overflow-hidden rounded-[clamp(1.5rem,3vw,3rem)] border border-white/10 bg-gradient-to-br from-slate-900 to-slate-950 text-white shadow-[0_2rem_6rem_rgb(2_6_23/0.32)] lg:grid-cols-[0.82fr_1.18fr]"
                                    initial={reduceMotion ? false : { opacity: 0.55, y: 48 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ amount: 0.2, once: true }}
                                    transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    <div className="pointer-events-none absolute -right-[15%] -top-[35%] -z-10 aspect-square w-[65%] rounded-full blur-3xl" style={{ backgroundColor: `${accent}35` }} aria-hidden="true" />

                                    <div className="flex flex-col items-start justify-center p-7 sm:p-10 lg:p-[clamp(2rem,5vw,5rem)]">
                                        <div className="flex items-center gap-3">
                                            <span className="font-mono text-sm font-extrabold" style={{ color: accent }}>{String(index + 1).padStart(2, "0")}</span>
                                            <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/60">{item.title}</span>
                                        </div>
                                        <h3 className="mt-8 max-w-xl text-4xl font-bold leading-[0.95] tracking-[-0.055em] sm:text-5xl lg:text-7xl">{project.title}</h3>
                                        <p className="mt-6 line-clamp-4 max-w-xl leading-7 text-white/65">{project.description}</p>

                                        {technologies.length > 0 && (
                                            <ul className="mt-7 flex flex-wrap gap-2" aria-label="Tecnologias utilizadas">
                                                {technologies.map((technology) => (
                                                    <li className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/75" key={technology}>{technology}</li>
                                                ))}
                                            </ul>
                                        )}

                                        <button className="mt-8 inline-flex min-h-13 items-center gap-3 rounded-full px-5 py-3 text-sm font-extrabold text-slate-950 shadow-xl transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white" style={{ backgroundColor: accent, boxShadow: `0 0.8rem 2.5rem ${accent}35` }} type="button" onClick={() => setSelectedProject(project)}>Conhecer o projeto<span aria-hidden="true">↗</span></button>
                                    </div>

                                    <button className="group relative grid min-w-0 place-items-center overflow-hidden p-6 text-left sm:p-10 lg:p-[clamp(2rem,5vw,5rem)]" type="button" onClick={() => setSelectedProject(project)} aria-label={`Abrir detalhes de ${project.title}`}>
                                        <span className="pointer-events-none absolute aspect-square w-3/4 rounded-full blur-3xl" style={{ backgroundColor: `${accent}30` }} aria-hidden="true" />
                                        <span className="relative z-10 block w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-slate-200 shadow-2xl shadow-black/50 transition duration-500 [transform:perspective(1000px)_rotateY(-5deg)_rotateX(2deg)] group-hover:-translate-y-2 group-hover:[transform:perspective(1000px)_rotateY(0deg)_rotateX(0deg)]">
                                            <span className="flex h-9 items-center gap-1.5 bg-slate-50 px-3" aria-hidden="true">
                                                <i className="h-2 w-2 rounded-full bg-rose-400" /><i className="h-2 w-2 rounded-full bg-amber-400" /><i className="h-2 w-2 rounded-full bg-emerald-400" /><b className="ml-2 truncate text-[10px] font-semibold text-slate-500">sossoftwares.com.br</b>
                                            </span>
                                            <span className="relative block aspect-[16/10]">
                                                <Image src={mainImage} alt={`Tela do projeto ${project.title}`} fill sizes="(max-width: 1024px) 92vw, 55vw" className="object-cover" />
                                            </span>
                                        </span>

                                        {detailImage && detailImage !== mainImage && (
                                            <span className="absolute bottom-[8%] right-[4%] z-20 hidden aspect-[4/3] w-[32%] overflow-hidden rounded-xl border-4 border-slate-950 bg-slate-900 shadow-2xl sm:block">
                                                <Image src={detailImage} alt={`Detalhe da interface de ${project.title}`} fill sizes="20vw" className="object-cover" />
                                            </span>
                                        )}

                                        <span className="absolute bottom-5 left-5 z-30 rounded-full border border-white/15 bg-black/45 px-4 py-2 text-xs font-bold text-white backdrop-blur transition group-hover:bg-white group-hover:text-slate-950 sm:bottom-8 sm:left-8">Ver detalhes <span aria-hidden="true">↗</span></span>
                                    </button>
                                </motion.div>
                            </article>
                        );
                    })}
                </div>
            </section>

            <section className="border-t border-slate-300 bg-slate-50/80 px-5 py-24 text-center dark:border-white/10 dark:bg-white/[0.025]">
                <p className={eyebrowClass}>Vamos construir algo útil?</p>
                <Link className="mt-8 inline-flex min-h-13 items-center gap-3 rounded-full bg-sky-600 px-6 py-3 font-bold text-white shadow-lg shadow-sky-600/20 transition hover:-translate-y-0.5 hover:bg-sky-500" href="/contato">Conversar sobre um projeto<span aria-hidden="true">↗</span></Link>
            </section>

            {selectedProject && <ModalProjetos project={selectedProject} onClose={() => setSelectedProject(null)} />}
        </main>
    );
}