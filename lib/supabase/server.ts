import "server-only";
import { createClient } from "@supabase/supabase-js";
import { assertAsciiEnv } from "@/lib/assertAsciiEnv";

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const rawAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!rawUrl || !rawAnonKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY env vars."
  );
}

/**
 * Anon-key client for server components / server actions that only need the
 * same public read access a browser client would have (RLS still applies).
 */
export function createServerSupabaseClient() {
  const supabaseUrl = assertAsciiEnv("NEXT_PUBLIC_SUPABASE_URL", rawUrl!);
  const supabaseAnonKey = assertAsciiEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", rawAnonKey!);
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false },
  });
}
