import { NextResponse } from "next/server";

import { getAuthenticatedProfile } from "@/lib/auth/guards";
import {
  getMercadoPagoPreferenceClient,
  getSiteOrigin,
  isMercadoPagoTestMode,
  isSafeMercadoPagoCheckoutUrl,
} from "@/lib/mercadopago/client";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const PAYABLE_STATUSES = new Set(["aberta", "vencida"]);

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function jsonError(message, status) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function POST(request, context) {
  const auth = await getAuthenticatedProfile();

  if (!auth) {
    return jsonError("Sessão inválida.", 401);
  }

  if (auth.perfil.role === "admin" || auth.perfil.status !== "ativo") {
    return jsonError("Acesso não autorizado.", 403);
  }

  const { faturaId } = await context.params;

  if (!isUuid(faturaId)) {
    return jsonError("Cobrança inválida.", 422);
  }

  let siteOrigin;

  try {
    siteOrigin = getSiteOrigin();
  } catch (error) {
    console.error("[CHECKOUT] Configuração inválida", {
      message: error.message,
    });
    return jsonError("Pagamento online indisponível no momento.", 503);
  }

  if (request.headers.get("origin") !== siteOrigin) {
    return jsonError("Origem da requisição não autorizada.", 403);
  }

  const { data: invoice, error: invoiceError } = await auth.supabase
    .from("faturas")
    .select(
      "id, empresa_id, assinatura_id, descricao, valor_centavos, vencimento, status, gateway, gateway_fatura_id, url_pagamento",
    )
    .eq("id", faturaId)
    .maybeSingle();

  if (invoiceError) {
    console.error("[CHECKOUT] Falha ao consultar fatura", {
      invoiceId: faturaId,
      code: invoiceError.code,
    });
    return jsonError("Não foi possível consultar a cobrança.", 500);
  }

  if (!invoice) {
    return jsonError("Cobrança não encontrada.", 404);
  }

  if (!PAYABLE_STATUSES.has(invoice.status)) {
    return jsonError("Esta cobrança não está disponível para pagamento.", 409);
  }

  if (!Number.isInteger(invoice.valor_centavos) || invoice.valor_centavos <= 0) {
    return jsonError("O valor desta cobrança é inválido.", 409);
  }

  if (invoice.gateway && invoice.gateway !== "mercado_pago") {
    return jsonError("Esta cobrança utiliza outro meio de pagamento.", 409);
  }

  if (
    invoice.gateway_fatura_id &&
    isSafeMercadoPagoCheckoutUrl(invoice.url_pagamento)
  ) {
    return NextResponse.json({
      success: true,
      checkoutUrl: invoice.url_pagamento,
      reused: true,
    });
  }

  try {
    const preference = await getMercadoPagoPreferenceClient().create({
      body: {
        items: [
          {
            id: invoice.id,
            title: invoice.descricao.slice(0, 120),
            description: `Cobrança com vencimento em ${invoice.vencimento}`,
            quantity: 1,
            currency_id: "BRL",
            unit_price: invoice.valor_centavos / 100,
          },
        ],
        payer: {
          email: auth.perfil.email,
        },
        external_reference: invoice.id,
        metadata: {
          fatura_id: invoice.id,
          assinatura_id: invoice.assinatura_id,
          empresa_id: invoice.empresa_id,
        },
        ...(siteOrigin.startsWith("https://") && {
          notification_url: `${siteOrigin}/api/webhooks/mercadopago?source_news=webhooks`,
        }),
        back_urls: {
          success: `${siteOrigin}/portal/pagamento/sucesso`,
          pending: `${siteOrigin}/portal/pagamento/pendente`,
          failure: `${siteOrigin}/portal/pagamento/erro`,
        },
        auto_return: "approved",
        statement_descriptor: "SOS SOFTWARES",
      },
      requestOptions: {
        idempotencyKey: `sos-fatura-${invoice.id}`,
      },
    });

    const preferenceId = preference.id;
    const checkoutUrl = isMercadoPagoTestMode()
      ? preference.sandbox_init_point || preference.init_point
      : preference.init_point;

    if (!preferenceId || !isSafeMercadoPagoCheckoutUrl(checkoutUrl)) {
      throw new Error("Resposta do Mercado Pago sem URL de checkout válida.");
    }

    const admin = createAdminClient();
    const { data: registeredCheckout, error: registerError } = await admin.rpc(
      "registrar_preferencia_mercado_pago",
      {
        p_ator_id: auth.perfil.id,
        p_fatura_id: invoice.id,
        p_preferencia_id: preferenceId,
        p_url_pagamento: checkoutUrl,
      },
    );

    if (registerError) {
      const unavailable = registerError.message?.includes(
        "Fatura indisponível para pagamento",
      );

      console.error("[CHECKOUT] Falha ao registrar preferência", {
        invoiceId: invoice.id,
        code: registerError.code,
        message: registerError.message,
      });

      return jsonError(
        unavailable
          ? "Esta cobrança não está mais disponível para pagamento."
          : "Não foi possível registrar a cobrança.",
        unavailable ? 409 : 500,
      );
    }

    if (!isSafeMercadoPagoCheckoutUrl(registeredCheckout?.url_pagamento)) {
      throw new Error("URL registrada para pagamento é inválida.");
    }

    return NextResponse.json(
      {
        success: true,
        checkoutUrl: registeredCheckout.url_pagamento,
        reused: registeredCheckout.preferencia_id !== preferenceId,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[CHECKOUT] Falha ao criar preferência", {
      invoiceId: invoice.id,
      message: error?.message,
      status: error?.status,
    });

    const configurationError =
      error?.message?.includes("MP_ACCESS_TOKEN") ||
      error?.message?.includes("SITE_URL");

    return jsonError(
      configurationError
        ? "Pagamento online ainda não foi configurado."
        : "Não foi possível iniciar o pagamento. Tente novamente.",
      configurationError ? 503 : 502,
    );
  }
}
