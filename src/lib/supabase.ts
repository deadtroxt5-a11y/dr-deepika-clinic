import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Production Supabase client (service role — bypasses RLS, so server-only).
 * The app currently runs on the local JSON store (src/lib/store.ts); this
 * client is ready for the production swap described in README.md.
 * Never import this from a client component.
 */
let cached: SupabaseClient | null = null;

export function supabaseAdmin(): SupabaseClient {
  if (cached) return cached;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set. See .env.example and README (Production setup)."
    );
  }
  cached = createClient(url, key, { auth: { persistSession: false } });
  return cached;
}

export function supabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
