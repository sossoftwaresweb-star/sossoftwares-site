import "server-only";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export async function getAuthenticatedProfile() {
    const supabase = await createClient();

    const {
        data: claimsData,
        error: claimsError,
    } = await supabase.auth.getClaims();

    const userId = claimsData?.claims?.sub;

    if (claimsError || !userId) {
        return null;
    }

    const {
        data: perfil,
        error: perfilError,
    } = await supabase
        .from("perfis")
        .select(
            "id, nome, email, telefone, empresa, role, status, deve_trocar_senha, created_at",
        )
        .eq("id", userId)
        .maybeSingle();

    if (perfilError || !perfil) {
        return null;
    }

    return {
        supabase,
        perfil,
    };
}

export async function requireAdmin() {
    const auth = await getAuthenticatedProfile();

    if (!auth) {
        redirect("/login");
    }

    if (auth.perfil.status !== "ativo") {
        redirect("/login?erro=conta-inativa");
    }

    if (auth.perfil.deve_trocar_senha) {
        redirect("/redefinir-senha?primeiro=1");
    }

    if (auth.perfil.role !== "admin") {
        redirect("/portal");
    }

    return auth;
}

export async function requireClient() {
    const auth = await getAuthenticatedProfile();

    if (!auth) {
        redirect("/login");
    }

    if (auth.perfil.status !== "ativo") {
        redirect("/login?erro=conta-inativa");
    }

    if (auth.perfil.deve_trocar_senha) {
        redirect("/redefinir-senha?primeiro=1");
    }

    if (auth.perfil.role === "admin") {
        redirect("/admin");
    }

    return auth;
}
