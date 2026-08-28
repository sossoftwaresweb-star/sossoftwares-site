"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
    FaArrowRight,
    FaCheck,
    FaEnvelope,
    FaExclamationCircle,
    FaEye,
    FaEyeSlash,
    FaLock,
    FaShieldAlt,
} from "react-icons/fa";

//import { supabase } from "../../lib/supabase";
import { createClient } from "@/lib/supabase/client";

const portalBenefits = [
    "Acesso às ferramentas contratadas",
    "Informações organizadas em um único ambiente",
    "Área individual protegida por autenticação",
];

function getLoginErrorMessage(error) {
    if (error?.message?.toLowerCase().includes("invalid login credentials")) {
        return "E-mail ou senha incorretos.";
    }

    return (
        error?.message ||
        "Não foi possível entrar. Confira os dados e tente novamente."
    );
}

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const supabase = createClient();

    async function handleLogin(event) {
        event.preventDefault();
        setLoading(true);
        setErrorMessage("");

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password: senha,
            });

            if (error) throw error;

            const user = data.user;

            if (!user) {
                throw new Error("Não foi possível identificar o usuário.");
            }

            const { data: perfil, error: perfilError } = await supabase
                .from("perfis")
                .select("role, deve_trocar_senha")
                .eq("id", user.id)
                .single();

            if (perfilError || !perfil) {
                await supabase.auth.signOut();
                throw new Error(
                    "O perfil desta conta não está disponível. Entre em contato com o suporte.",
                );
            }

            await fetch("/api/auth/auditoria", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "sessao.login" }),
            }).catch((auditError) => {
                console.error("Falha ao registrar acesso:", auditError);
            });

            router.replace(
                perfil.deve_trocar_senha
                    ? "/redefinir-senha?primeiro=1"
                    : perfil.role === "admin"
                      ? "/admin"
                      : "/portal",
            );
            router.refresh();
        } catch (error) {
            console.error("Erro ao entrar:", error);
            setErrorMessage(getLoginErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }

    function clearError() {
        if (errorMessage) setErrorMessage("");
    }

    return (
        <main className="relative isolate flex min-h-[calc(100svh-6rem)] items-center overflow-hidden bg-white px-5 py-12 text-slate-700 transition-colors duration-300 sm:px-8 lg:px-10 dark:bg-[#0b1020] dark:text-slate-300">
            <div className="pointer-events-none absolute -left-40 -top-40 -z-10 h-[32rem] w-[32rem] rounded-full bg-sky-300/25 blur-3xl dark:bg-sky-500/10" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-48 -right-40 -z-10 h-[38rem] w-[38rem] rounded-full bg-violet-300/20 blur-3xl dark:bg-violet-500/10" aria-hidden="true" />

            <section className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-slate-300 bg-white/80 shadow-2xl shadow-slate-950/10 backdrop-blur-xl lg:grid-cols-[1.05fr_0.95fr] dark:border-white/10 dark:bg-[#0f1629]/90 dark:shadow-black/30">
                <div className="relative overflow-hidden bg-white p-7 text-slate-950 sm:p-11 lg:p-14 dark:bg-[#0f1629] dark:text-white">
                    <div
                        className="pointer-events-none absolute -left-28 -top-28 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl dark:bg-sky-500/25"
                        aria-hidden="true"
                    />

                    <div
                        className="pointer-events-none absolute -bottom-32 -right-24 h-72 w-72 rounded-full bg-violet-500/5 blur-3xl dark:bg-violet-500/15"
                        aria-hidden="true"
                    />

                    <div className="relative flex h-full flex-col">
                        <div className="flex items-center gap-3 text-sm font-bold text-slate-600 dark:text-slate-300">
                            <span className="grid h-10 min-w-10 place-items-center rounded-xl bg-sky-500 px-2 text-white">
                                SOS
                            </span>

                            <span>Portal de clientes</span>
                        </div>

                        <div className="my-auto py-14">
                            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-300">
                                Área exclusiva
                            </p>

                            <h1 className="mt-5 max-w-xl text-4xl font-bold leading-[1.02] tracking-[-0.05em] text-slate-950 sm:text-5xl lg:text-6xl dark:text-white">
                                Acesse sua conta e continue
                                <span className="text-sky-600 dark:text-sky-300">
                                    {" "}de onde parou.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-lg leading-7 text-slate-600 dark:text-slate-300">
                                Um ambiente simples para acessar as soluções e informações
                                disponibilizadas pela SOS Softwares.
                            </p>

                            <ul className="mt-8 space-y-3">
                                {portalBenefits.map((benefit) => (
                                    <li
                                        className="flex items-center gap-3 text-sm font-semibold text-slate-700 dark:text-slate-200"
                                        key={benefit}
                                    >
                                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sky-100 text-xs text-sky-600 dark:bg-sky-400/15 dark:text-sky-300">
                                            <FaCheck />
                                        </span>

                                        {benefit}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-5 text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                            <FaShieldAlt
                                className="mt-0.5 shrink-0 text-sky-600 dark:text-sky-300"
                                aria-hidden="true"
                            />

                            <p>
                                Utilize somente suas credenciais pessoais. A SOS Softwares
                                nunca solicitará sua senha por mensagem.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col justify-center bg-white p-7 sm:p-11 lg:p-14 dark:bg-[#0f1629]">
                    <span
                        className="grid h-13 w-13 place-items-center rounded-2xl bg-sky-100 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400"
                        aria-hidden="true"
                    >
                        <FaLock />
                    </span>

                    <p className="mt-7 text-xs font-extrabold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">
                        Entrar no portal
                    </p>

                    <h2 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-slate-950 sm:text-4xl dark:text-white">
                        Bem-vindo.
                    </h2>

                    <p className="mt-2 leading-7 text-slate-600 dark:text-slate-300">
                        Informe o e-mail e a senha vinculados à sua conta.
                    </p>

                    <form className="mt-8 space-y-5" onSubmit={handleLogin}>
                        <div>
                            <label
                                className="mb-2 block text-sm font-bold text-slate-800 dark:text-slate-200"
                                htmlFor="login-email"
                            >
                                E-mail
                            </label>

                            <div className="group relative">
                                <FaEnvelope
                                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-sky-500"
                                    aria-hidden="true"
                                />

                                <input
                                    id="login-email"
                                    className="w-full rounded-2xl border border-slate-300 bg-white py-3.5 pl-11 pr-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky-400"
                                    type="email"
                                    placeholder="voce@empresa.com.br"
                                    value={email}
                                    onChange={(event) => {
                                        setEmail(event.target.value);
                                        clearError();
                                    }}
                                    autoComplete="email"
                                    disabled={loading}
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <div className="mb-2 flex items-center justify-between gap-3">
                                <label
                                    className="block text-sm font-bold text-slate-800 dark:text-slate-200"
                                    htmlFor="login-password"
                                >
                                    Senha
                                </label>
                                <Link
                                    href="/recuperar-senha"
                                    className="text-xs font-bold text-sky-600 hover:text-sky-500 dark:text-sky-400"
                                >
                                    Esqueci minha senha
                                </Link>
                            </div>

                            <div className="group relative">
                                <FaLock
                                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-sky-500"
                                    aria-hidden="true"
                                />

                                <input
                                    id="login-password"
                                    className="w-full rounded-2xl border border-slate-300 bg-white py-3.5 pl-11 pr-12 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky-400"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Digite sua senha"
                                    value={senha}
                                    onChange={(event) => {
                                        setSenha(event.target.value);
                                        clearError();
                                    }}
                                    autoComplete="current-password"
                                    disabled={loading}
                                    required
                                />

                                <button
                                    className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:opacity-50 dark:hover:bg-white/10 dark:hover:text-white"
                                    type="button"
                                    onClick={() => setShowPassword((visible) => !visible)}
                                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                                    aria-pressed={showPassword}
                                    disabled={loading}
                                >
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>
                        </div>

                        {errorMessage && (
                            <div
                                className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm leading-6 text-rose-800 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200"
                                role="alert"
                            >
                                <FaExclamationCircle
                                    className="mt-1 shrink-0"
                                    aria-hidden="true"
                                />
                                <span>{errorMessage}</span>
                            </div>
                        )}

                        <button
                            className="inline-flex min-h-13 w-full items-center justify-center gap-3 rounded-full bg-sky-600 px-6 py-3 font-bold text-white shadow-lg shadow-sky-600/20 transition hover:-translate-y-0.5 hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Verificando acesso..." : "Entrar"}
                            {!loading && <FaArrowRight aria-hidden="true" />}
                        </button>
                    </form>

                    <div className="mt-7 border-t border-slate-300 pt-6 text-sm dark:border-white/10">
                        <span className="text-slate-500 dark:text-slate-400">
                            Não consegue acessar sua conta?{" "}
                        </span>

                        <Link
                            className="font-bold text-sky-600 hover:text-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-sky-400"
                            href="/contato"
                        >
                            Falar com o suporte
                        </Link>
                    </div>

                    <Link
                        className="mt-7 w-fit text-sm font-semibold text-slate-500 transition hover:text-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-slate-400 dark:hover:text-sky-400"
                        href="/"
                    >
                        ← Voltar para o site
                    </Link>
                </div>
            </section>
        </main>
    );
}
