import { redirect } from "next/navigation";

import PasswordResetForm from "@/app/redefinir-senha/PasswordResetForm";
import { getAuthenticatedProfile } from "@/lib/auth/guards";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Redefinir senha",
  description: "Crie uma nova senha para sua conta SOS Softwares.",
  noIndex: true,
});

export default async function ResetPasswordPage({ searchParams }) {
  const auth = await getAuthenticatedProfile();

  if (!auth || auth.perfil.status !== "ativo") {
    redirect("/login?erro=link-recuperacao-invalido");
  }

  const params = await searchParams;

  return (
    <main className="grid min-h-[calc(100svh-6rem)] place-items-center bg-[#f4f7fb] px-4 py-12 text-slate-900 dark:bg-[#090f1c] dark:text-white">
      <section className="w-full max-w-lg rounded-[2rem] border border-slate-200 bg-white p-7 shadow-2xl shadow-slate-950/10 sm:p-10 dark:border-white/10 dark:bg-[#0f1728]">
        <PasswordResetForm firstAccess={params?.primeiro === "1"} />
      </section>
    </main>
  );
}
