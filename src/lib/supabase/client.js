import { createBrowserClient } from "@supabase/ssr";

let browserClient;

function getPublicKey() {
    return (
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
}

export function createClient() {
    if (!browserClient) {
        browserClient = createBrowserClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL,
            getPublicKey(),
        );
    }

    return browserClient;
}
