import "server-only";

import { createAdminClient } from "./supabase/admin";

// Compatibilidade temporária. Nunca importe este arquivo em Client Components.
export const supabaseAdmin = createAdminClient();
