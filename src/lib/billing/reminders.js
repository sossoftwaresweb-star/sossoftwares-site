import "server-only";

import { transporter } from "@/lib/mail";
import { createAdminClient } from "@/lib/supabase/admin";

const BATCH_LIMIT = 50;

const COPY = {
  vencimento_3_dias: {
    subject: "Sua cobrança vence em 3 dias",
    title: "Lembrete de vencimento",
    message: "Sua próxima cobrança vence em 3 dias.",
  },
  vencimento_1_dia: {
    subject: "Sua cobrança vence amanhã",
    title: "Vencimento amanhã",
    message: "Sua cobrança vence amanhã.",
  },
  pagamento_atrasado: {
    subject: "Pagamento pendente na SOS Softwares",
    title: "Pagamento em atraso",
    message: "Identificamos uma cobrança vencida em sua assinatura.",
  },
  acesso_bloqueado: {
    subject: "Acesso suspenso por pagamento pendente",
    title: "Regularize sua assinatura",
    message:
      "O período de tolerância terminou e o acesso foi temporariamente bloqueado.",
  },
};

function formatCurrency(amountCents) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format((amountCents ?? 0) / 100);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(
    new Date(`${value}T12:00:00Z`),
  );
}

function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>'"]/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;",
      })[character],
  );
}

function getPortalUrl() {
  try {
    return new URL("/portal", process.env.SITE_URL).toString();
  } catch {
    return null;
  }
}

function buildEmail(reminder, portalUrl) {
  const copy = COPY[reminder.tipo];
  const companyName = reminder.empresa_nome || "cliente";
  const amount = formatCurrency(reminder.valor_centavos);
  const dueDate = formatDate(reminder.vencimento);

  return {
    subject: copy.subject,
    text: `${copy.title}\n\nOlá, ${companyName}.\n\n${copy.message}\n\nCobrança: ${reminder.descricao}\nValor: ${amount}\nVencimento: ${dueDate}\n\nAcesse o portal para consultar ou realizar o pagamento:\n${portalUrl}\n\nSOS Softwares`,
    html: `
      <div style="margin:0;background:#f1f5f9;padding:32px 16px;font-family:Arial,sans-serif;color:#0f172a">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:20px;padding:32px">
          <p style="margin:0;color:#0284c7;font-size:12px;font-weight:700;letter-spacing:2px">SOS SOFTWARES</p>
          <h1 style="margin:12px 0 16px;font-size:26px">${escapeHtml(copy.title)}</h1>
          <p style="line-height:1.7">Olá, <strong>${escapeHtml(companyName)}</strong>.</p>
          <p style="line-height:1.7">${escapeHtml(copy.message)}</p>
          <div style="margin:24px 0;background:#f8fafc;border-radius:14px;padding:20px">
            <p style="margin:0 0 8px"><strong>${escapeHtml(reminder.descricao)}</strong></p>
            <p style="margin:0 0 6px">Valor: <strong>${escapeHtml(amount)}</strong></p>
            <p style="margin:0">Vencimento: <strong>${escapeHtml(dueDate)}</strong></p>
          </div>
          <a href="${escapeHtml(portalUrl)}" style="display:inline-block;background:#0284c7;color:#ffffff;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:12px">Acessar portal do cliente</a>
          <p style="margin:28px 0 0;color:#64748b;font-size:13px;line-height:1.6">A confirmação do pagamento ocorre automaticamente após o processamento pelo Mercado Pago.</p>
        </div>
      </div>
    `,
  };
}

async function finishReminder(admin, reminderId, success, error = null) {
  const { error: finishError } = await admin.rpc(
    "finalizar_lembrete_cobranca",
    {
      p_notificacao_id: reminderId,
      p_sucesso: success,
      p_erro: error,
    },
  );

  if (finishError) {
    console.error("[BILLING] Falha ao finalizar lembrete", {
      reminderId,
      code: finishError.code,
    });
  }
}

export async function sendBillingReminders() {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS?.trim();
  const portalUrl = getPortalUrl();

  if (!emailUser || !emailPass || !portalUrl) {
    console.warn("[BILLING] Lembretes não configurados.");
    return {
      configured: false,
      reserved: 0,
      sent: 0,
      failed: 0,
    };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("reservar_lembretes_cobranca", {
    p_referencia: null,
    p_limite: BATCH_LIMIT,
  });

  if (error) {
    console.error("[BILLING] Falha ao reservar lembretes", {
      code: error.code,
      message: error.message,
    });
    throw new Error("Não foi possível preparar os lembretes de cobrança.");
  }

  const reminders = data ?? [];
  let sent = 0;
  let failed = 0;

  for (const reminder of reminders) {
    try {
      const email = buildEmail(reminder, portalUrl);
      await transporter.sendMail({
        from: `"SOS Softwares" <${emailUser}>`,
        to: reminder.destinatario,
        subject: email.subject,
        text: email.text,
        html: email.html,
      });
      await finishReminder(admin, reminder.notificacao_id, true);
      sent += 1;
    } catch (sendError) {
      failed += 1;
      console.error("[BILLING] Falha ao enviar lembrete", {
        reminderId: reminder.notificacao_id,
        message: sendError.message,
      });
      await finishReminder(
        admin,
        reminder.notificacao_id,
        false,
        sendError.message,
      );
    }
  }

  return {
    configured: true,
    reserved: reminders.length,
    sent,
    failed,
  };
}
