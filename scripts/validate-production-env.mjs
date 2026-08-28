const productionMode = process.argv.includes("--production");

const errors = [];
const warnings = [];

function value(name) {
  return process.env[name]?.trim() ?? "";
}

function requireOne(names, description) {
  const selected = names.find((name) => value(name));

  if (!selected) {
    errors.push(`${description}: configure ${names.join(" ou ")}.`);
    return null;
  }

  return selected;
}

function validateUrl(name, { production = false } = {}) {
  const rawValue = value(name);

  if (!rawValue) {
    errors.push(`Configure ${name}.`);
    return null;
  }

  try {
    const parsed = new URL(rawValue);

    if (!new Set(["http:", "https:"]).has(parsed.protocol)) {
      errors.push(`${name} deve usar http ou https.`);
    }

    if (production && parsed.protocol !== "https:") {
      errors.push(`${name} deve usar https em produção.`);
    }

    if (
      production &&
      new Set(["localhost", "127.0.0.1", "::1"]).has(parsed.hostname)
    ) {
      errors.push(`${name} não pode apontar para localhost em produção.`);
    }

    return parsed;
  } catch {
    errors.push(`${name} não contém uma URL válida.`);
    return null;
  }
}

function requireSecret(name, minimumLength = 1) {
  const secret = value(name);

  if (!secret) {
    errors.push(`Configure ${name}.`);
  } else if (secret.length < minimumLength) {
    errors.push(`${name} deve ter pelo menos ${minimumLength} caracteres.`);
  }
}

validateUrl("SITE_URL", { production: productionMode });
validateUrl("NEXT_PUBLIC_SUPABASE_URL", { production: true });

const publicKeyName = requireOne(
  [
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  ],
  "Chave pública do Supabase",
);
const privateKeyName = requireOne(
  ["SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY"],
  "Chave privada do Supabase",
);

if (
  publicKeyName &&
  privateKeyName &&
  value(publicKeyName) === value(privateKeyName)
) {
  errors.push("As chaves pública e privada do Supabase não podem ser iguais.");
}

requireSecret("MP_ACCESS_TOKEN");
requireSecret("MP_WEBHOOK_SECRET");
requireSecret("CRON_SECRET", 32);
requireSecret("EMAIL_PASS");

const emailUser = value("EMAIL_USER");

if (!emailUser) {
  errors.push("Configure EMAIL_USER.");
} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailUser)) {
  errors.push("EMAIL_USER não contém um e-mail válido.");
}

if (!productionMode) {
  warnings.push(
    "Modo local: execute novamente com --production antes de publicar.",
  );
}

console.log(
  `\nValidação de ambiente (${productionMode ? "produção" : "local"})`,
);

if (warnings.length) {
  warnings.forEach((warning) => console.log(`AVISO: ${warning}`));
}

if (errors.length) {
  errors.forEach((error) => console.error(`ERRO: ${error}`));
  console.error(`\nVALIDAÇÃO REPROVADA: ${errors.length} erro(s).`);
  process.exitCode = 1;
} else {
  console.log("VALIDAÇÃO APROVADA: variáveis obrigatórias configuradas.");
}
