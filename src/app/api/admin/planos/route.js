import { NextResponse } from "next/server";

import { getAuthenticatedProfile } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";

const PERIODICITIES = new Set(["mensal", "trimestral", "semestral", "anual"]);

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function parseAmountCents(value) {
  const normalized = String(value ?? "")
    .trim()
    .replace(",", ".");
  const amount = Number(normalized);

  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.round(amount * 100);
}

function validatePayload(body) {
  const solutionName = normalizeText(body?.solutionName);
  const planName = normalizeText(body?.planName);
  const periodicity = normalizeText(body?.periodicity).toLowerCase();
  const payload = {
    solutionName,
    solutionSlug: slugify(normalizeText(body?.solutionSlug) || solutionName),
    solutionDescription: normalizeText(body?.solutionDescription) || null,
    planName,
    planDescription: normalizeText(body?.planDescription) || null,
    amountCents: parseAmountCents(body?.amount),
    periodicity,
  };

  if (solutionName.length < 2 || solutionName.length > 120) {
    return { error: "Informe o nome da solução.", payload };
  }

  if (!payload.solutionSlug) {
    return {
      error: "Não foi possível gerar o identificador da solução.",
      payload,
    };
  }

  if (planName.length < 2 || planName.length > 120) {
    return { error: "Informe o nome do plano.", payload };
  }

  if (payload.amountCents === null) {
    return { error: "Informe um valor válido.", payload };
  }

  if (!PERIODICITIES.has(periodicity)) {
    return { error: "Selecione uma periodicidade válida.", payload };
  }

  return { error: null, payload };
}

export async function POST(request) {
  const auth = await getAuthenticatedProfile();

  if (!auth) {
    return NextResponse.json(
      { success: false, message: "Sessão inválida." },
      { status: 401 },
    );
  }

  if (auth.perfil.role !== "admin" || auth.perfil.status !== "ativo") {
    return NextResponse.json(
      { success: false, message: "Acesso não autorizado." },
      { status: 403 },
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Corpo da requisição inválido." },
      { status: 400 },
    );
  }

  const { error: validationError, payload } = validatePayload(body);

  if (validationError) {
    return NextResponse.json(
      { success: false, message: validationError },
      { status: 422 },
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("cadastrar_plano", {
    p_ator_id: auth.perfil.id,
    p_solucao_nome: payload.solutionName,
    p_solucao_slug: payload.solutionSlug,
    p_solucao_descricao: payload.solutionDescription,
    p_plano_nome: payload.planName,
    p_plano_descricao: payload.planDescription,
    p_valor_centavos: payload.amountCents,
    p_periodicidade: payload.periodicity,
  });

  if (error) {
    console.error("[ADMIN] Falha ao criar plano", {
      code: error.code,
      message: error.message,
    });

    return NextResponse.json(
      {
        success: false,
        message:
          error.code === "23505"
            ? "Esse plano já existe para a solução selecionada."
            : "Não foi possível criar o plano.",
      },
      { status: error.code === "23505" ? 409 : 500 },
    );
  }

  return NextResponse.json(
    {
      success: true,
      solutionId: data.solucao_id,
      planId: data.plano_id,
    },
    { status: 201 },
  );
}
