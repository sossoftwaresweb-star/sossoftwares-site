"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const router = useRouter();
    const { user, perfil, logout } = useAuth();
    const [dark, setDark] = useState(() => {
        if (typeof window === "undefined") {
            return false;
        }

        return window.localStorage.getItem("theme") === "dark";
    });
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Aplica o tema
    useEffect(() => {
        if (dark) {
            document.documentElement.classList.add("dark");
            localStorage.setItem("theme", "dark");
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.setItem("theme", "light");
        }
    }, [dark]);

    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {

        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };

        window.addEventListener("scroll", handleScroll);

        return () =>
            window.removeEventListener("scroll", handleScroll);

    }, []);

    return (
        <nav
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b
        ${scrolled
                    ? "bg-sky-300/80 backdrop-blur-xl shadow-lg border-sky-200/20 dark:bg-gray-500"
                    : "bg-sky-800 dark:bg-white border-transparent"
                }`}
        >
            <div className="h-30 md:h-22 flex items-center justify-between px-3 md:px-10 gap-2">

                {/* Logo */}
                <div
                    onClick={() => router.push("/")}
                    className="cursor-pointer select-none"
                >
                    <p className="titulo-nome text-5xl md:font-black text-white dark:text-black tracking-tight">
                        SoS Softwares
                    </p>
                </div>

                {/* Menu */}
                <div className="hidden text-2xl md:flex items-center gap-10">

                    <Link
                        href="/projetos"
                        className="
                        titulo-menu
                        text-white
                        dark:text-black
                        hover:opacity-70
                        transition-all
                        duration-200
                    "
                    >
                        Construa seu Software
                    </Link>

                    <Link
                        href="/portfolio"
                        className="
                        titulo-menu
                        text-white
                        dark:text-black
                        hover:opacity-70
                        transition-all
                        duration-200
                    "
                    >
                        Nossos Projetos
                    </Link>

                    <Link
                        href="/contato"
                        className="
                        titulo-menu
                        text-white
                        dark:text-black
                        hover:opacity-70
                        transition-all
                        duration-200
                    "
                    >
                        Contato
                    </Link>

                </div>

                <div className="flex md:gap-10">
                    {/* Login / Usuário */}
                    {!user ? (
                        <Link
                            href="/login"
                            className="
            px-5
            py-2
            rounded-full
            bg-sky-600
            hover:bg-sky-500
            text-white
            titulo-menu
            transition-all
            duration-200
            shadow-lg
            shadow-sky-900/20
        "
                        >
                            Login
                        </Link>
                    ) : (
                        <>
                            {/* MOBILE */}
                            <div className="flex md:hidden flex-col items-center justify-center gap-1">

                                <Link
                                    href={perfil?.role === "admin" ? "/admin" : "/portal"}
                                    className="
                    max-w-[90px]
                    truncate
                    text-xs
                    font-medium
                    text-white
                    dark:text-black
                    hover:opacity-70
                    transition-all
                "
                                >
                                    {perfil?.role === "admin"
                                        ? perfil?.nome
                                        : perfil?.empresa}
                                </Link>

                                <button
                                    onClick={logout}
                                    className="
                    rounded-full
                    border
                    border-white/30
                    dark:border-black/20
                    px-3
                    py-1
                    text-[10px]
                    leading-none
                    text-white
                    dark:text-black
                    hover:bg-white/10
                    dark:hover:bg-black/10
                    transition-all
                "
                                >
                                    Sair
                                </button>

                            </div>

                            {/* DESKTOP */}
                            <div className="hidden md:flex items-center">

                                <Link
                                    href={perfil?.role === "admin" ? "/admin" : "/portal"}
                                    className="
                    flex
                    flex-col
                    text-right
                    rounded-lg
                    px-3
                    py-2
                    transition-all
                    duration-200
                    hover:bg-white/10
                    dark:hover:bg-black/10
                "
                                >
                                    <span className="text-xs text-white/70 dark:text-black/60">
                                        Logado como
                                    </span>

                                    <span className="text-xs font-medium text-white dark:text-black">
                                        {perfil?.role === "admin"
                                            ? perfil?.nome
                                            : perfil?.empresa}
                                    </span>
                                </Link>

                                <button
                                    onClick={logout}
                                    className="
                    px-4
                    py-2
                    rounded-full
                    border
                    border-white/30
                    dark:border-black/20
                    text-white
                    dark:text-black
                    hover:bg-white/10
                    dark:hover:bg-black/10
                    transition-all
                "
                                >
                                    Sair
                                </button>

                            </div>
                        </>
                    )}

                    {/* Tema */}
                    <div className="flex flex-col items-center">

                        <button
                            suppressHydrationWarning
                            onClick={() => setDark((prev) => !prev)}
                            className="
                            w-11
                            h-11
                            rounded-full
                            bg-white/10
                            hover:bg-white/20
                            dark:bg-black/10
                            dark:hover:bg-black/20
                            transition-all
                            flex
                            items-center
                            justify-center
                            text-xl
                        "
                        >
                            {dark ? "🌙" : "☀️"}
                        </button>

                    </div>

                </div>

                {/* Botão Mobile */}
                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="
        md:hidden
        text-white
        dark:text-black
        text-3xl
    "
                >
                    {mobileMenuOpen ? "✕" : "☰"}
                </button>

            </div>

            {mobileMenuOpen && (
                <div
                    className="
            absolute
            top-20
            right-5
            w-64
            md:hidden
            bg-sky-800
            dark:bg-white
            rounded-xl
            shadow-xl
            border
            border-white/10
            dark:border-black/10
            p-4
        "
                >

                    {/* Navegação */}
                    <div className="flex flex-col gap-4 text-2xl">

                        <Link
                            href="/projetos"
                            onClick={() => setMobileMenuOpen(false)}
                            className="text-white dark:text-black"
                        >
                            Construa seu Software
                        </Link>

                        <Link
                            href="/portfolio"
                            onClick={() => setMobileMenuOpen(false)}
                            className="text-white dark:text-black"
                        >
                            Nossos Projetos
                        </Link>

                        <Link
                            href="/contato"
                            onClick={() => setMobileMenuOpen(false)}
                            className="text-white dark:text-black"
                        >
                            Contato
                        </Link>

                    </div>
                </div>
            )}

        </nav>
    );
}