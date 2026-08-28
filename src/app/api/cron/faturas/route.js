import { timingSafeEqual } from "node:crypto";

import { NextResponse } from "next/server";

import { processDelinquency } from "@/lib/billing/delinquency";
import { generateRecurringInvoices } from "@/lib/billing/recurring-invoices";
import { sendBillingReminders } from "@/lib/billing/reminders";

export const runtime = "nodejs";

function secretsMatch(received, expected) {
  const receivedBuffer = Buffer.from(received ?? "");
  const expectedBuffer = Buffer.from(expected ?? "");

  return (
    receivedBuffer.length === expectedBuffer.length &&
    receivedBuffer.length > 0 &&
    timingSafeEqual(receivedBuffer, expectedBuffer)
  );
}

export async function GET(request) {
  const cronSecret = process.env.CRON_SECRET?.trim();

  if (!cronSecret || cronSecret.length < 32) {
    console.error("[CRON] CRON_SECRET ausente ou muito curta.");
    return NextResponse.json(
      { success: false, message: "Cron não configurado." },
      { status: 503 },
    );
  }

  const expectedAuthorization = `Bearer ${cronSecret}`;

  if (
    !secretsMatch(
      request.headers.get("authorization"),
      expectedAuthorization,
    )
  ) {
    return NextResponse.json(
      { success: false, message: "Acesso não autorizado." },
      { status: 401 },
    );
  }

  try {
    const generation = await generateRecurringInvoices();
    const delinquency = await processDelinquency();
    const reminders = await sendBillingReminders();

    return NextResponse.json(
      { success: true, result: { generation, delinquency, reminders } },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[CRON] Falha no ciclo financeiro diário", {
      message: error.message,
    });
    return NextResponse.json(
      { success: false, message: "Falha no ciclo financeiro diário." },
      { status: 500 },
    );
  }
}
