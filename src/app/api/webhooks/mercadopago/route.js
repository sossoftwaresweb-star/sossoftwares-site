import {
  InvalidWebhookSignatureError,
  WebhookSignatureValidator,
} from "mercadopago";
import { NextResponse } from "next/server";

import {
  getMercadoPagoPaymentClient,
  getMercadoPagoWebhookSecret,
} from "@/lib/mercadopago/client";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const SIGNATURE_TOLERANCE_MS = 10 * 60 * 1000;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const PAYMENT_STATUS_MAP = {
  approved: "aprovada",
  authorized: "pendente",
  cancelled: "cancelada",
  charged_back: "estornada",
  in_mediation: "pendente",
  in_process: "pendente",
  pending: "pendente",
  refunded: "estornada",
  rejected: "recusada",
};

function jsonResponse(status = 200) {
  return NextResponse.json({ received: status === 200 }, { status });
}

function getSignatureTimestamp(signature) {
  const timestampPart = signature
    ?.split(",")
    .map((part) => part.trim())
    .find((part) => part.startsWith("ts="));
  const timestamp = timestampPart?.slice(3);

  if (!timestamp || !/^\d+$/.test(timestamp)) return null;

  const numericTimestamp = Number(timestamp);

  if (!Number.isSafeInteger(numericTimestamp)) return null;

  return timestamp.length >= 13 ? numericTimestamp : numericTimestamp * 1000;
}

function isRecentSignature(signature) {
  const timestamp = getSignatureTimestamp(signature);

  return (
    timestamp !== null &&
    Math.abs(Date.now() - timestamp) <= SIGNATURE_TOLERANCE_MS
  );
}

function toAmountCents(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;

  return Math.round((value + Number.EPSILON) * 100);
}

function getTransactionStatus(payment, amountCents) {
  if (payment.status === "refunded") {
    const refundedCents = toAmountCents(payment.transaction_amount_refunded);

    if (refundedCents !== null && refundedCents < amountCents) {
      return "aprovada";
    }
  }

  return PAYMENT_STATUS_MAP[payment.status] ?? null;
}

function getPaymentMethod(payment) {
  return (
    [payment.payment_type_id, payment.payment_method_id]
      .filter(Boolean)
      .join(":")
      .slice(0, 120) || null
  );
}

function getSafeGatewayData(payment) {
  return {
    status_original: payment.status ?? null,
    status_detalhe: payment.status_detail ?? null,
    moeda: payment.currency_id ?? null,
    modo_producao: payment.live_mode ?? null,
    tipo_pagamento: payment.payment_type_id ?? null,
    metodo_pagamento: payment.payment_method_id ?? null,
    valor_estornado: payment.transaction_amount_refunded ?? 0,
    atualizado_em: payment.date_last_updated ?? null,
    pedido_id: payment.order?.id ? String(payment.order.id) : null,
  };
}

export async function POST(request) {
  const dataId = request.nextUrl.searchParams.get("data.id");
  const eventType =
    request.nextUrl.searchParams.get("type") ||
    request.nextUrl.searchParams.get("topic");
  const signature = request.headers.get("x-signature");
  const requestId = request.headers.get("x-request-id");

  let webhookSecret;

  try {
    webhookSecret = getMercadoPagoWebhookSecret();
  } catch (error) {
    console.error("[MP_WEBHOOK] Configuração ausente", {
      message: error.message,
    });
    return jsonResponse(503);
  }

  try {
    WebhookSignatureValidator.validate({
      xSignature: signature,
      xRequestId: requestId,
      dataId,
      secret: webhookSecret,
    });

    if (!isRecentSignature(signature)) {
      console.warn("[MP_WEBHOOK] Assinatura expirada", { requestId });
      return jsonResponse(401);
    }
  } catch (error) {
    if (error instanceof InvalidWebhookSignatureError) {
      console.warn("[MP_WEBHOOK] Assinatura inválida", {
        requestId,
        reason: error.reason,
      });
      return jsonResponse(401);
    }

    console.error("[MP_WEBHOOK] Falha ao validar assinatura", {
      requestId,
      message: error?.message,
    });
    return jsonResponse(500);
  }

  if (eventType !== "payment") {
    return jsonResponse();
  }

  if (!dataId || !/^\d{1,30}$/.test(dataId)) {
    console.warn("[MP_WEBHOOK] ID de pagamento inválido", { requestId });
    return jsonResponse(422);
  }

  try {
    const payment = await getMercadoPagoPaymentClient().get({ id: dataId });
    const paymentId = payment.id ? String(payment.id) : null;
    const invoiceId = payment.external_reference;

    if (paymentId !== dataId || !UUID_PATTERN.test(invoiceId ?? "")) {
      console.warn("[MP_WEBHOOK] Pagamento sem referência válida", {
        requestId,
        paymentId,
      });
      return jsonResponse();
    }

    const admin = createAdminClient();
    const { data: invoice, error: invoiceError } = await admin
      .from("faturas")
      .select(
        "id, empresa_id, assinatura_id, valor_centavos, status, gateway",
      )
      .eq("id", invoiceId)
      .maybeSingle();

    if (invoiceError) {
      throw invoiceError;
    }

    if (!invoice) {
      console.warn("[MP_WEBHOOK] Fatura não encontrada", {
        requestId,
        paymentId,
        invoiceId,
      });
      return jsonResponse();
    }

    const amountCents = toAmountCents(payment.transaction_amount);
    const metadata = payment.metadata ?? {};
    const metadataMatches =
      (!metadata.fatura_id || metadata.fatura_id === invoice.id) &&
      (!metadata.empresa_id || metadata.empresa_id === invoice.empresa_id) &&
      (!metadata.assinatura_id ||
        metadata.assinatura_id === invoice.assinatura_id);

    if (
      invoice.gateway !== "mercado_pago" ||
      payment.currency_id !== "BRL" ||
      amountCents !== invoice.valor_centavos ||
      !metadataMatches
    ) {
      console.error("[MP_WEBHOOK] Pagamento incompatível com a fatura", {
        requestId,
        paymentId,
        invoiceId,
        currency: payment.currency_id,
        amountCents,
      });
      return jsonResponse();
    }

    const transactionStatus = getTransactionStatus(payment, amountCents);

    if (!transactionStatus) {
      console.warn("[MP_WEBHOOK] Status de pagamento desconhecido", {
        requestId,
        paymentId,
        status: payment.status,
      });
      return jsonResponse();
    }

    const paidAt =
      transactionStatus === "aprovada" ? payment.date_approved ?? null : null;
    const { error: processError } = await admin.rpc(
      "processar_pagamento_mercado_pago",
      {
        p_fatura_id: invoice.id,
        p_gateway_pagamento_id: paymentId,
        p_valor_centavos: amountCents,
        p_status: transactionStatus,
        p_metodo: getPaymentMethod(payment),
        p_pago_em: paidAt,
        p_dados_gateway: getSafeGatewayData(payment),
      },
    );

    if (processError) {
      throw processError;
    }

    console.info("[MP_WEBHOOK] Pagamento processado", {
      requestId,
      paymentId,
      invoiceId,
      status: transactionStatus,
    });

    return jsonResponse();
  } catch (error) {
    if (error?.status === 404) {
      console.warn("[MP_WEBHOOK] Pagamento ainda não disponível na API", {
        requestId,
        paymentId: dataId,
      });
      return jsonResponse();
    }

    console.error("[MP_WEBHOOK] Falha ao processar pagamento", {
      requestId,
      paymentId: dataId,
      code: error?.code,
      status: error?.status,
      message: error?.message,
    });

    return jsonResponse(502);
  }
}
