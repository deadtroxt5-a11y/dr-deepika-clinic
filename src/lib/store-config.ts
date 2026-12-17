/**
 * Data-store backend selection — env-only, NO node builtins, so this
 * module is safe to import from instrumentation.ts (which Next.js also
 * compiles for the edge runtime). The actual store lives in store.ts.
 *
 *   DATA_STORE=json      Local development only: JSON file in ./data.
 *   DATA_STORE=supabase  Postgres via supabase/schema.sql.
 *   (unset)              production → supabase, otherwise json.
 */

export type StoreBackend = "json" | "supabase";

export function storeBackend(): StoreBackend {
  const v = (process.env.DATA_STORE || "").toLowerCase();
  if (v === "supabase" || v === "json") return v;
  return process.env.NODE_ENV === "production" ? "supabase" : "json";
}

/** Throws a clear, actionable error when the selected backend cannot run.
 *  Called from instrumentation.ts at server startup (production) so a
 *  misconfigured deploy fails immediately instead of at first request. */
export function assertStoreConfig(): void {
  if (storeBackend() !== "supabase") return;
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "[clinic] Production requires Supabase but SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set. " +
      "Set them (see .env.example; run supabase/schema.sql first), or set DATA_STORE=json for a local production test only."
    );
  }
}
