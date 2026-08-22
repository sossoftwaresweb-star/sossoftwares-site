"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import ModalProjetos from "../../components/ModalProjetos";
import { portfolioProjects } from "./portfolioProjects";

const ALL_PROJECTS = "Todos";
const categories = [
    ALL_PROJECTS,
    ...new Set(portfolioProjects.map((project) => project.category)),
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

export default function Portfolio() {
    const [activeCategory, setActiveCategory] = useState(ALL_PROJECTS);
    const [selectedProject, setSelectedProject] = useState(null);
    const reduceMotion = useReducedMotion();

    const visibleProjects =
        activeCategory === ALL_PROJECTS
            ? portfolioProjects
            : portfolioProjects.filter(
                (project) => project.category === activeCategory,
            );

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
                <div className="max-w-6xl items-center">
                    <p className={eyebrowClass}>Portfólio selecionado</p>
                    <h1 className="mt-5 text-5xl font-bold leading-[0.95] tracking-[-0.065em] text-slate-950 sm:text-6xl lg:text-7xl xl:text-8xl dark:text-white">
                        Projetos que saíram da ideia
                        <span className="text-sky-600 dark:text-sky-400"> e se tornaram experiências digitais.</span>
                    </h1>
                    <p className="mt-7 text-xl leading-8 text-slate-600 sm:text-2xl dark:text-slate-300">
                        Uma seleção de sites, sistemas, aplicações e estudos que representam nossa evolução em produto, interface e desenvolvimento.
                    </p>

                    <div className="mt-9 flex flex-nowrap justify-center gap-3">
                        <a className="inline-flex min-h-13 items-center gap-3 rounded-full bg-sky-600 px-6 py-3 font-bold text-white shadow-lg shadow-sky-600/20 transition hover:-translate-y-0.5 hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500" href="#portfolio-grid">Ver trabalhos<span aria-hidden="true">↓</span></a>
                        <Link className="inline-flex min-h-13 items-center gap-3 rounded-full border border-slate-300 bg-white/70 px-6 py-3 font-bold text-slate-900 backdrop-blur transition hover:-translate-y-0.5 hover:border-sky-500 hover:text-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-sky-400 dark:hover:text-sky-400" href="/contato">Iniciar um projeto<span aria-hidden="true">↗</span></Link>
                    </div>

                    <dl className="mt-12 mx-auto grid max-w-3xl grid-cols-1 gap-px overflow-hidden rounded-2xl border border-slate-300 bg-slate-200 sm:grid-cols-3 dark:border-white/10 dark:bg-white/10">
                        <div className="bg-white/90 p-5 dark:bg-[#0f1629]"><dt className="text-3xl font-bold text-slate-950 dark:text-white">{String(portfolioProjects.length).padStart(2, "0")}</dt><dd className="mt-1 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">projetos apresentados</dd></div>
                        <div className="bg-white/90 p-5 dark:bg-[#0f1629]"><dt className="text-3xl font-bold text-slate-950 dark:text-white">{String(categories.length - 1).padStart(2, "0")}</dt><dd className="mt-1 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">áreas de atuação</dd></div>
                        <div className="bg-white/90 p-5 dark:bg-[#0f1629]"><dt className="text-3xl font-bold text-slate-950 dark:text-white">100%</dt><dd className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">experiência responsiva</dd></div>
                    </dl>
                </div>
            </section>

            <section className="md:mx-20 scroll-mt-24 px-5 pb-24 sm:px-8 lg:px-10 lg:pb-32" id="portfolio-grid" aria-labelledby="portfolio-title">
                <header className="grid gap-7 border-t border-slate-300 pt-16 lg:grid-cols-[1fr_0.55fr] lg:items-end dark:border-white/10">
                    <div>
                        <p className={eyebrowClass}>Trabalhos selecionados</p>
                        <h2 className="mt-3 max-w-4xl text-3xl font-bold leading-tight tracking-[-0.04em] text-slate-950 sm:text-5xl lg:text-6xl dark:text-white" id="portfolio-title">Cada projeto resolve um desafio diferente.</h2>
                    </div>
                    <p className="max-w-xl leading-7">Filtre por área ou selecione um projeto para conhecer as telas, a proposta e as tecnologias utilizadas.</p>
                </header>

                <div className="mt-10 flex flex-wrap gap-2" aria-label="Filtrar portfólio">
                    {categories.map((category) => {
                        const isActive = activeCategory === category;
                        return (
                            <button
                                className={`rounded-full border px-4 py-2 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${isActive ? "border-sky-600 bg-sky-600 text-white shadow-lg shadow-sky-600/15 dark:border-sky-400 dark:bg-sky-400 dark:text-slate-950" : "border-slate-300 bg-white/70 text-slate-600 hover:border-sky-400 hover:text-sky-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-sky-400 dark:hover:text-sky-400"}`}
                                type="button"
                                key={category}
                                aria-pressed={isActive}
                                onClick={() => setActiveCategory(category)}
                            >
                                {category}
                            </button>
                        );
                    })}
                </div>

                <motion.div className="mt-10 grid gap-5 lg:grid-cols-2" layout>
                    <AnimatePresence mode="popLayout">
                        {visibleProjects.map((project, index) => {
                            const technologies = getTechnologies(project.techs);
                            const secondaryImage = project.images?.[1] || project.images?.[0] || null;

                            return (
                                <motion.article
                                    className={`group overflow-hidden rounded-[1.75rem] border border-slate-300 bg-white shadow-sm transition-colors hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.035] dark:hover:border-sky-400/40 ${project.featured ? "lg:col-span-2 lg:grid lg:grid-cols-[1.18fr_0.82fr]" : ""}`}
                                    key={project.id}
                                    layout
                                    initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
                                    transition={{ duration: reduceMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    <button
                                        className="relative isolate block min-h-72 w-full overflow-hidden bg-slate-950 p-5 text-left sm:min-h-96 sm:p-8"
                                        type="button"
                                        onClick={() => setSelectedProject(project)}
                                        aria-label={`Abrir detalhes de ${project.title}`}
                                    >
                                        <span className="absolute inset-0 -z-10 opacity-70" style={{ background: `radial-gradient(circle at 70% 30%, ${project.accent}55, transparent 58%)` }} aria-hidden="true" />
                                        <span className="relative mx-auto block w-full max-w-3xl overflow-hidden rounded-xl border border-white/15 bg-slate-100 shadow-2xl shadow-black/50 transition duration-500 group-hover:-translate-y-1">
                                            <span className="flex h-9 items-center gap-1.5 bg-slate-50 px-3" aria-hidden="true">
                                                <i className="h-2 w-2 rounded-full bg-rose-400" /><i className="h-2 w-2 rounded-full bg-amber-400" /><i className="h-2 w-2 rounded-full bg-emerald-400" />
                                                <b className="ml-2 truncate text-[10px] font-semibold text-slate-500">sossoftwares.com.br</b>
                                            </span>
                                            <span className="relative block aspect-[16/10]">
                                                <Image src={project.img} alt={`Capa do projeto ${project.title}`} fill sizes={project.featured ? "(max-width: 1024px) 92vw, 58vw" : "(max-width: 1024px) 92vw, 42vw"} className="object-cover" />
                                            </span>
                                        </span>

                                        {project.featured && secondaryImage && secondaryImage !== project.img && (
                                            <span className="absolute bottom-5 right-5 hidden aspect-[4/3] w-[30%] overflow-hidden rounded-xl border-4 border-slate-950 bg-slate-900 shadow-2xl sm:block">
                                                <Image src={secondaryImage} alt={`Detalhe da interface de ${project.title}`} fill sizes="20vw" className="object-cover" />
                                            </span>
                                        )}

                                        <span className="absolute bottom-4 left-4 rounded-full border border-white/15 bg-black/45 px-4 py-2 text-xs font-bold text-white backdrop-blur transition group-hover:bg-white group-hover:text-slate-950 sm:bottom-6 sm:left-6">Ver projeto <span aria-hidden="true">↗</span></span>
                                    </button>

                                    <div className="flex flex-col p-7 sm:p-9">
                                        <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.16em]">
                                            <span style={{ color: project.accent }}>{String(index + 1).padStart(2, "0")}</span>
                                            <span className="text-slate-400">{project.category}</span>
                                        </div>
                                        <h3 className="mt-5 text-3xl font-bold tracking-[-0.04em] text-slate-950 sm:text-4xl dark:text-white">{project.title}</h3>
                                        <p className="mt-4 line-clamp-4 leading-7">{project.description}</p>

                                        {technologies.length > 0 && (
                                            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tecnologias utilizadas">
                                                {technologies.map((technology) => (
                                                    <li className="rounded-full border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300" key={technology}>{technology}</li>
                                                ))}
                                            </ul>
                                        )}

                                        <button className="mt-7 inline-flex w-fit items-center gap-2 font-bold text-slate-950 transition hover:gap-3 hover:text-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-white dark:hover:text-sky-400" type="button" onClick={() => setSelectedProject(project)}>Conhecer o projeto<span aria-hidden="true">↗</span></button>
                                    </div>
                                </motion.article>
                            );
                        })}
                    </AnimatePresence>
                </motion.div>

                <p className="mt-6 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
                    {visibleProjects.length === 1 ? "1 projeto encontrado" : `${visibleProjects.length} projetos encontrados`}
                </p>
            </section>

            <section className="border-t border-slate-300 bg-slate-50/80 px-5 py-24 text-center dark:border-white/10 dark:bg-white/[0.025]">
                <p className={eyebrowClass}>Do portfólio para o seu negócio</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Link className="inline-flex min-h-13 items-center gap-3 rounded-full bg-sky-600 px-6 py-3 font-bold text-white shadow-lg shadow-sky-600/20 transition hover:-translate-y-0.5 hover:bg-sky-500" href="/contato">Conversar com a SOS<span aria-hidden="true">↗</span></Link>
                    <Link className="inline-flex min-h-13 items-center gap-3 rounded-full border border-slate-300 bg-white px-6 py-3 font-bold text-slate-900 transition hover:border-sky-500 hover:text-sky-600 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-sky-400 dark:hover:text-sky-400" href="/projetos">Conhecer nossas soluções</Link>
                </div>
            </section>

            {selectedProject && <ModalProjetos project={selectedProject} onClose={() => setSelectedProject(null)} />}
        </main>
    );
}