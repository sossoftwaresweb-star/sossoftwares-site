import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
    title: "Portfólio de Projetos",
    description:
        "Conheça os sistemas web, aplicativos, plataformas SaaS e projetos digitais desenvolvidos pela SOS Softwares.",
    path: "/portfolio",
});

export default function PortfolioLayout({ children }) {
    return children;
}
