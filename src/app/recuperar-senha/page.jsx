"use client";

import Link from "next/link";
import { useState } from "react";
import { FaArrowLeft, FaCheckCircle, FaEnvelope } from "react-icons/fa";

import { createClient } from "@/lib/supabase/client";

export default function RecoverPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setErrorMessage("");

    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/redefinir-senha`;
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo },
      );

      if (error) throw error;
      setSent(true);
    } catch (error) {
      console.error("[AUTH] Falha ao solicitar recuperação", {
        code: error?.code,
      });
      setErrorMessage(
        "Não foi possível enviar agora. Aguarde alguns minutos e tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-[calc(100svh-6rem)] place-items-center bg-[#f4f7fb] px-4 py-12 text-slate-900 dark:bg-[#090f1c] dark:text-white">
      <section className="w-full max-w-lg rounded-[2rem] border border-slate-200 bg-white p-7 shadow-2xl shadow-slate-950/10 sm:p-10 dark:border-white/10 dark:bg-[#0f1728]">
        <p className="text-xs font-black uppercase tracking-[.2em] text-sky-600">
          SOS Softwares
        </p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">
          Recuperar senha
        </h1>

        {sent ? (
          <div className="mt-7">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
              <FaCheckCircle aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-black">Confira seu e-mail</h2>
            <p className="mt-2 leading-7 text-slate-600 dark:text-slate-300">
              Se existir uma conta vinculada ao endereço informado, você
              receberá um link para criar uma nova senha.
            </p>
            <p className="mt-3 text-sm text-slate-500">
              Confira também as pastas de spam e lixo eletrônico.
            </p>
          </div>
        ) : (
          <>
            <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
              Informe o e-mail da conta. Enviaremos um link de uso único para
              redefinir sua senha.
            </p>
            <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-2 block text-sm font-bold">E-mail</span>
                <span className="relative block">
                  <FaEnvelope
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    required
                    disabled={loading}
                    className="w-full rounded-2xl border border-slate-300 bg-white py-3.5 pl-11 pr-4 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 disabled:opacity-60 dark:border-white/10 dark:bg-white/5"
                    placeholder="voce@empresa.com.br"
                  />
                </span>
              </label>

              {errorMessage && (
                <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-200">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-sky-600 px-6 py-3.5 font-bold text-white disabled:opacity-60"
              >
                {loading ? "Enviando..." : "Enviar link de recuperação"}
              </button>
            </form>
          </>
        )}

        <Link
          href="/login"
          className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-sky-600"
        >
          <FaArrowLeft aria-hidden="true" />
          Voltar para o login
        </Link>
      </section>
    </main>
  );
}
