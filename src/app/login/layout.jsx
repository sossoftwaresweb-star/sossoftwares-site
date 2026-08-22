import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
    title: "Acesso do Cliente",
    description:
        "Acesse sua conta e consulte as informações das soluções contratadas na SOS Softwares.",
    noIndex: true,
});

export default function LoginLayout({ children }) {
    return children;
}