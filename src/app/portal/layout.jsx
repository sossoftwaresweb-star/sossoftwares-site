import { createPageMetadata } from "@/lib/seo";
import { requireClient } from "@/lib/auth/guards";

export const metadata = createPageMetadata({
    title: "Portal do Cliente",
    description:
        "Área privada para clientes da SOS Softwares.",
    noIndex: true,
});

export default async function PortalLayout({ children }) {
    await requireClient();
    return children;
}
