import "server-only";

import { MercadoPagoConfig, Payment, Preference } from "mercadopago";

let mercadoPagoConfig;
let paymentClient;
let preferenceClient;

function getAccessToken() {
  const accessToken = process.env.MP_ACCESS_TOKEN?.trim();

  if (!accessToken) {
    throw new Error("MP_ACCESS_TOKEN não configurado.");
  }

  return accessToken;
}

export function getMercadoPagoPreferenceClient() {
  if (!preferenceClient) {
    preferenceClient = new Preference(getMercadoPagoConfig());
  }

  return preferenceClient;
}

export function getMercadoPagoPaymentClient() {
  if (!paymentClient) {
    paymentClient = new Payment(getMercadoPagoConfig());
  }

  return paymentClient;
}

function getMercadoPagoConfig() {
  if (!mercadoPagoConfig) {
    mercadoPagoConfig = new MercadoPagoConfig({
      accessToken: getAccessToken(),
      options: { timeout: 10000 },
    });
  }

  return mercadoPagoConfig;
}

export function getMercadoPagoWebhookSecret() {
  const secret = process.env.MP_WEBHOOK_SECRET?.trim();

  if (!secret) {
    throw new Error("MP_WEBHOOK_SECRET não configurado.");
  }

  return secret;
}

export function isMercadoPagoTestMode() {
  return getAccessToken().startsWith("TEST-");
}

export function getSiteOrigin() {
  const configuredUrl = process.env.SITE_URL?.trim();

  if (!configuredUrl) {
    throw new Error("SITE_URL não configurada.");
  }

  let siteUrl;

  try {
    siteUrl = new URL(configuredUrl);
  } catch {
    throw new Error("SITE_URL inválida.");
  }

  if (!["http:", "https:"].includes(siteUrl.protocol)) {
    throw new Error("SITE_URL deve usar HTTP ou HTTPS.");
  }

  if (
    process.env.NODE_ENV === "production" &&
    siteUrl.protocol !== "https:"
  ) {
    throw new Error("SITE_URL deve usar HTTPS em produção.");
  }

  return siteUrl.origin;
}

export function isSafeMercadoPagoCheckoutUrl(value) {
  if (!value) return false;

  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();

    return (
      url.protocol === "https:" &&
      (hostname === "mercadopago.com" ||
        hostname.endsWith(".mercadopago.com") ||
        hostname === "mercadopago.com.br" ||
        hostname.endsWith(".mercadopago.com.br"))
    );
  } catch {
    return false;
  }
}
