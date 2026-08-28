import { createPageMetadata } from "@/lib/seo";
import { requireAdmin } from "@/lib/auth/guards";

export const metadata = createPageMetadata({
    title: "Administração",
    description:
        "Área administrativa privada da SOS Softwares.",
    noIndex: true,
});

export default async function AdminLayout({ children }) {
    await requireAdmin();
    return children;
}
