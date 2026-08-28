import "server-only";

import { createClient } from "@supabase/supabase-js";

let adminClient;

export function createAdminClient() {
    if (!adminClient) {
        const secretKey =
            process.env.SUPABASE_SECRET_KEY ||
            process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (!secretKey) {
            throw new Error("Chave secreta do Supabase não configurada.");
        }

        adminClient = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL,
            secretKey,
            {
                auth: {
                    autoRefreshToken: false,
                    persistSession: false,
                    detectSessionInUrl: false,
                },
            },
        );
    }

    return adminClient;
}
