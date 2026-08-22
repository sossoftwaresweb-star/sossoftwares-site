import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
    title: "Soluções de Software para Empresas",
    description:
        "Explore soluções em sistemas web, aplicativos, plataformas, inteligência artificial, landing pages e softwares personalizados.",
    path: "/projetos",
});

export default function ProjetosLayout({ children }) {
    return children;
}
