import Image from "next/image";
import Tecnologias from "../components/Tecnologias";
import Slide from "../components/Slide";
import CardServicos from "../components/CardServicos";

import {
    FaGlobe,
    FaMobileAlt,
    FaLaptopCode,
    FaCogs,
    FaCheckCircle,
    FaArrowRight,
    FaCode,
    FaRocket,
    FaShieldAlt
} from "react-icons/fa";

const servicos = [
    {
        icon: <FaGlobe />,
        title: "Sites Profissionais",
        description:
            "Projetos modernos, rápidos e preparados para gerar credibilidade e novos clientes."
    },
    {
        icon: <FaMobileAlt />,
        title: "Aplicativos Mobile",
        description:
            "Experiências completas para Android e iOS desenvolvidas com foco em desempenho."
    },
    {
        icon: <FaLaptopCode />,
        title: "Sistemas Web",
        description:
            "Ferramentas inteligentes para automatizar processos e aumentar a produtividade."
    },
    {
        icon: <FaCogs />,
        title: "Softwares Sob Medida",
        description:
            "Soluções exclusivas desenvolvidas conforme a realidade da sua empresa."
    }
];

const diferenciais = [
    "Arquitetura moderna",
    "Alta performance",
    "Segurança em primeiro lugar",
    "Design profissional",
    "Escalabilidade",
    "Suporte especializado"
];

export default function Inicio() {
    return (
        <div className=" text-white">

            {/* HERO */}

            <section className="relative overflow-hidden">

                <div className="absolute inset-0 bg-gradient-to-br from-blue-700/20 via-cyan-500/10 to-transparent" />

                <div className="flex flex-col lg:flex-row gap-10 items-center p-3">

                    <div className="w-full lg:w-1/2">

                        <span className="inline-flex items-center rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm texto">
                            Desenvolvimento de Software
                        </span>

                        <h1 className="mt-8 text-5xl md:text-7xl font-black leading-tight">

                            Tecnologia para
                            <span className="block text-cyan-600">
                                acelerar negócios.
                            </span>

                        </h1>

                        <p className="mt-8 texto text-xl leading-9 max-w-xl">

                            Criamos sistemas, aplicativos e plataformas
                            digitais que unem design, velocidade e
                            inovação para transformar empresas.

                        </p>

                    </div>

                    <div className="relative w-full h-96">
                        <Image
                            src="/projetos/sos-advocacia/capa-advocacia.png"
                            alt="Capa do SOS"
                            fill
                            className="absolute inset-0 object-contain object-top transition-opacity duration-700 opacity-100"
                        />
                    </div>
                    {/* 
                    <div className="w-full lg:w-1/2 flex justify-center">
                        <Slide />
                    </div>
*/}
                </div>

            </section>

            <div className="border border-zinc-800 bg-zinc-900/70 backdrop-blur-xl p-8">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6">
                        <FaRocket className="text-4xl text-cyan-600 mb-5" />
                        <h3 className="font-bold mb-2">
                            Performance
                        </h3>
                        <p className="text-zinc-400 text-sm">
                            Sistemas rápidos e preparados para crescer.
                        </p>
                    </div>

                    <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6">
                        <FaShieldAlt className="text-4xl text-cyan-600 mb-5" />
                        <h3 className="font-bold mb-2">
                            Segurança
                        </h3>
                        <p className="text-zinc-400 text-sm">
                            Proteção de dados e arquitetura robusta.
                        </p>
                    </div>

                    <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6">
                        <FaCode className="text-4xl text-cyan-600 mb-5" />
                        <h3 className="font-bold mb-2">
                            Código Limpo
                        </h3>
                        <p className="text-zinc-400 text-sm">
                            Projetos organizados e fáceis de evoluir.
                        </p>
                    </div>

                    <div className="md:col-span-3 flex justify-center mt-6">
                        <div className="rounded-2xl max-w-xs bg-gradient-to-br from-cyan-500 to-blue-600 p-6">
                            <h2 className="text-5xl font-black">
                                100%
                            </h2>

                            <p className="mt-4">
                                Projetos personalizados para cada cliente.
                            </p>
                        </div>
                    </div>

                </div>

            </div>

            {/* SOBRE */}

            <section className="max-w-7xl mx-auto px-6 py-24">

                <div className="grid lg:grid-cols-2 gap-16 items-center">

                    <div>

                        <span className="text-cyan-600 font-semibold uppercase tracking-widest">
                            Sobre nós
                        </span>

                        <h1 className="text-4xl font-black mt-5">
                            Desenvolvemos soluções digitais de alto nível.
                        </h1>

                    </div>

                    <div className="space-y-6 texto leading-8">

                        <p>
                            A SOS Softwares entrega plataformas modernas para
                            empresas que desejam automatizar processos,
                            fortalecer sua presença digital e crescer através
                            da tecnologia.
                        </p>

                        <p>
                            Cada projeto é planejado para oferecer desempenho,
                            escalabilidade e excelente experiência para o
                            usuário usando tecnologias modernas.
                        </p>

                    </div>

                </div>

            </section>

            <section>
                <Tecnologias />
            </section>

            {/* SERVIÇOS */}

            <section className="max-w-7xl mx-auto px-6 py-24">

                <div className="flex justify-between items-end mb-14">

                    <div>

                        <span className="text-cyan-600 uppercase font-semibold">
                            Serviços
                        </span>

                        <h2 className="text-4xl font-black mt-3">
                            O que desenvolvemos
                        </h2>

                    </div>

                </div>

                <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-8 text-sky-500">

                    {servicos.map((service, index) => (
                        <CardServicos
                            key={index}
                            icon={service.icon}
                            title={service.title}
                            description={service.description}
                        />
                    ))}

                </div>

            </section>

            {/* DIFERENCIAIS */}

            <section className="py-24 bg-zinc-900">

                <div className="max-w-7xl mx-auto px-6">

                    <div className="text-center mb-16">

                        <span className="text-cyan-600 uppercase font-semibold">
                            Diferenciais
                        </span>

                        <h2 className="text-4xl font-black mt-4">
                            Por que escolher a SOS?
                        </h2>

                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">

                        {diferenciais.map((item, index) => (

                            <div
                                key={index}
                                className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 hover:border-cyan-500 transition"
                            >

                                <FaCheckCircle className="text-cyan-600 text-3xl mb-6" />

                                <h3 className="font-semibold text-lg">
                                    {item}
                                </h3>

                            </div>

                        ))}

                    </div>

                </div>

            </section>

            {/* CTA */}

            <section className="py-28">

                <div className="max-w-5xl mx-auto px-6">

                    <div className="rounded-[40px] overflow-hidden bg-gradient-to-r from-cyan-500 to-blue-700 p-16 text-center">

                        <h2 className="text-5xl text-white/90! font-black leading-tight">
                            Vamos construir o próximo software da sua empresa?
                        </h2>

                        <p className="text-xl mt-8 text-white/90 max-w-2xl mx-auto">

                            Transforme sua ideia em uma plataforma moderna,
                            escalável e preparada para o futuro.

                        </p>

                        <button className="mt-12 inline-flex items-center gap-4 rounded-xl bg-white text-zinc-900 px-10 py-5 font-bold hover:scale-105 transition">

                            Solicitar orçamento

                            <FaArrowRight />

                        </button>

                    </div>

                </div>

            </section>

        </div>
    );
}