const configuredBaseUrl =
  process.env.TEST_BASE_URL?.trim() ||
  process.env.SITE_URL?.trim() ||
  "http://localhost:3000";

let baseUrl;

try {
  baseUrl = new URL(configuredBaseUrl);
} catch {
  console.error("TEST_BASE_URL ou SITE_URL não contém uma URL válida.");
  process.exit(1);
}

const results = [];

async function check({ name, path, method = "GET", headers, body, validate }) {
  try {
    const response = await fetch(new URL(path, baseUrl), {
      method,
      headers,
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
    });
    const failure = validate(response);

    results.push({ name, ok: !failure, detail: failure || `${response.status}` });
  } catch (error) {
    results.push({ name, ok: false, detail: error.message });
  }
}

function expectStatus(expected) {
  return (response) =>
    response.status === expected
      ? null
      : `esperado ${expected}, recebido ${response.status}`;
}

function expectLoginRedirect(expectedNext) {
  return (response) => {
    if (![307, 308].includes(response.status)) {
      return `esperado redirecionamento, recebido ${response.status}`;
    }

    const location = response.headers.get("location");

    if (!location) {
      return "redirecionamento sem cabeçalho Location";
    }

    const destination = new URL(location, baseUrl);

    if (
      destination.pathname !== "/login" ||
      destination.searchParams.get("next") !== expectedNext
    ) {
      return `destino inesperado: ${destination.pathname}${destination.search}`;
    }

    return null;
  };
}

const publicPages = [
  ["Página inicial", "/"],
  ["Login", "/login"],
  ["Recuperação de senha", "/recuperar-senha"],
];

for (const [name, path] of publicPages) {
  await check({ name, path, validate: expectStatus(200) });
}

await check({
  name: "Admin exige login",
  path: "/admin",
  validate: expectLoginRedirect("/admin"),
});
await check({
  name: "Portal exige login",
  path: "/portal",
  validate: expectLoginRedirect("/portal"),
});
await check({
  name: "Cron rejeita chamada sem segredo",
  path: "/api/cron/faturas",
  validate: expectStatus(401),
});

const requestHeaders = {
  "Content-Type": "application/json",
  Origin: baseUrl.origin,
};

await check({
  name: "Auditoria rejeita sessão ausente",
  path: "/api/auth/auditoria",
  method: "POST",
  headers: requestHeaders,
  body: JSON.stringify({ action: "sessao.login" }),
  validate: expectStatus(401),
});
await check({
  name: "Geração de faturas rejeita sessão ausente",
  path: "/api/admin/faturas/gerar",
  method: "POST",
  headers: requestHeaders,
  body: "{}",
  validate: expectStatus(401),
});

console.log(`\nSmoke test: ${baseUrl.origin}`);

for (const result of results) {
  console.log(`${result.ok ? "PASSOU" : "FALHOU"} - ${result.name} (${result.detail})`);
}

const failures = results.filter((result) => !result.ok);

if (failures.length) {
  console.error(`\nTESTES REPROVADOS: ${failures.length} falha(s).`);
  process.exitCode = 1;
} else {
  console.log(`\nTESTES APROVADOS: ${results.length} verificações concluídas.`);
}
