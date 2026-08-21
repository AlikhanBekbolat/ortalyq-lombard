import "server-only";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Service-role client that bypasses RLS entirely. Server-only: never import
 * this from a client component or leak SUPABASE_SERVICE_ROLE_KEY to the
 * browser. Used exclusively by admin server actions (lot CRUD, moderation,
 * admin login lookup, bid/stat reporting).
 */
export function createAdminSupabaseClient() {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY env vars."
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });
}
