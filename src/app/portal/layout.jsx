import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
    title: "Portal do Cliente",
    description:
        "Área privada para clientes da SOS Softwares.",
    noIndex: true,
});

export default function PortalLayout({ children }) {
    return children;
}
