import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
    title: "Contato e Orçamento",
    description:
        "Solicite um orçamento para desenvolvimento de sistemas web, aplicativos, plataformas digitais e softwares sob medida.",
    path: "/contato",
});

export default function ContatoLayout({ children }) {
    return children;
}