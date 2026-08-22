import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
    title: "Administração",
    description:
        "Área administrativa privada da SOS Softwares.",
    noIndex: true,
});

export default function AdminLayout({ children }) {
    return children;
}