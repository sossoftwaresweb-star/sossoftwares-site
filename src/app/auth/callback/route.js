import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

const ALLOWED_DESTINATIONS = new Set(["/redefinir-senha"]);

function getSiteOrigin(request) {
  try {
    return new URL(process.env.SITE_URL).origin;
  } catch {
    return new URL(request.url).origin;
  }
}

export async function GET(request) {
  const requestUrl = new URL(request.url);
  const origin = getSiteOrigin(request);
  const code = requestUrl.searchParams.get("code");
  const requestedDestination = requestUrl.searchParams.get("next");
  const destination = ALLOWED_DESTINATIONS.has(requestedDestination)
    ? requestedDestination
    : "/redefinir-senha";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(new URL(destination, origin));
    }

    console.error("[AUTH] Falha ao trocar código de recuperação", {
      code: error.code,
    });
  }

  return NextResponse.redirect(
    new URL("/login?erro=link-recuperacao-invalido", origin),
  );
}
