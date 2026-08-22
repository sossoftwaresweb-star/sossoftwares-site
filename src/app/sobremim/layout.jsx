import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
    title: "Sobre Antonni e a SOS Softwares",
    description:
        "Conheça Antonni, desenvolvedor e fundador da SOS Softwares, e sua experiência na criação de sistemas, aplicativos e plataformas SaaS.",
    path: "/sobremim",
});

export default function SobreMimLayout({ children }) {
    return children;
}