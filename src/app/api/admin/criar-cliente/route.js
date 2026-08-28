import { NextResponse } from "next/server";

import { getAuthenticatedProfile } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function isValidDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

function isValidAccessUrl(value) {
  if (!value) return true;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function validatePayload(body) {
  const payload = {
    nome: normalizeText(body?.nome),
    empresa: normalizeText(body?.empresa),
    email: normalizeText(body?.email).toLowerCase(),
    telefone: normalizeText(body?.telefone) || null,
    senha: typeof body?.senha === "string" ? body.senha : "",
    planoId: normalizeText(body?.planoId),
    inicioEm: normalizeText(body?.inicioEm),
    primeiroVencimento: normalizeText(body?.primeiroVencimento),
    acessoUrl: normalizeText(body?.acessoUrl) || null,
  };

  if (payload.nome.length < 3 || payload.nome.length > 120) {
    return { error: "Informe um nome válido.", payload };
  }

  if (payload.empresa.length < 2 || payload.empresa.length > 160) {
    return { error: "Informe o nome da empresa.", payload };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    return { error: "Informe um e-mail válido.", payload };
  }

  if (payload.senha.length < 12) {
    return {
      error: "A senha temporária deve ter pelo menos 12 caracteres.",
      payload,
    };
  }

  if (!isUuid(payload.planoId)) {
    return { error: "Selecione um plano válido.", payload };
  }

  if (!isValidDate(payload.inicioEm)) {
    return { error: "Informe uma data de início válida.", payload };
  }

  if (!isValidDate(payload.primeiroVencimento)) {
    return { error: "Informe o primeiro vencimento.", payload };
  }

  const dueDay = Number(payload.primeiroVencimento.slice(-2));

  if (dueDay < 1 || dueDay > 28) {
    return {
      error: "O dia do vencimento deve estar entre 1 e 28.",
      payload,
    };
  }

  if (payload.primeiroVencimento < payload.inicioEm) {
    return {
      error: "O vencimento não pode ser anterior ao início.",
      payload,
    };
  }

  if (!isValidAccessUrl(payload.acessoUrl)) {
    return { error: "Informe uma URL de acesso válida.", payload };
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
  let createdUserId = null;

  try {
    const { data: userData, error: userError } =
      await admin.auth.admin.createUser({
        email: payload.email,
        password: payload.senha,
        email_confirm: true,
        user_metadata: { nome: payload.nome },
      });

    if (userError) throw userError;

    createdUserId = userData.user.id;

    const { data: customer, error: customerError } = await admin.rpc(
      "cadastrar_cliente_com_assinatura",
      {
        p_ator_id: auth.perfil.id,
        p_usuario_id: createdUserId,
        p_nome: payload.nome,
        p_email: payload.email,
        p_telefone: payload.telefone,
        p_empresa: payload.empresa,
        p_plano_id: payload.planoId,
        p_inicio_em: payload.inicioEm,
        p_primeiro_vencimento: payload.primeiroVencimento,
        p_acesso_url: payload.acessoUrl,
      },
    );

    if (customerError) throw customerError;

    return NextResponse.json(
      {
        success: true,
        companyId: customer.empresa_id,
        subscriptionId: customer.assinatura_id,
        invoiceId: customer.fatura_id,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[ADMIN] Falha ao criar cliente", {
      code: error?.code,
      message: error?.message,
    });

    if (createdUserId) {
      const { error: cleanupError } =
        await admin.auth.admin.deleteUser(createdUserId);

      if (cleanupError) {
        console.error("[ADMIN] Falha no rollback do usuário", {
          userId: createdUserId,
          code: cleanupError.code,
        });
      }
    }

    const duplicated =
      error?.code === "23505" ||
      error?.message?.toLowerCase().includes("already");

    return NextResponse.json(
      {
        success: false,
        message: duplicated
          ? "Já existe uma conta com esse e-mail ou empresa."
          : "Não foi possível criar o cliente.",
      },
      { status: duplicated ? 409 : 500 },
    );
  }
}
