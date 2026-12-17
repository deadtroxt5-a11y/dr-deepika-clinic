// Imported from store-config (no node builtins) — instrumentation.ts is
// also compiled for the edge runtime, where node:fs would fail the build.
import { assertStoreConfig } from "./lib/store-config";

// Pin the hook to the Node.js runtime: the assertion is a startup-only
// Node concern, and this silences the "edge runtime disables static
// generation" build warning.
export const runtime = "nodejs";

/** Server startup hook. In production the data store must be Supabase
 *  with SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY present — fail
 *  immediately with a clear error instead of limping along (and never
 *  fall back to writing files on a production filesystem).
 *
 *  Skipped during `next build` (NEXT_PHASE=phase-production-build) so
 *  builds never need credentials, and skipped outside production.
 *  For a local production test without Supabase: DATA_STORE=json. */
export async function register() {
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  if (process.env.NODE_ENV !== "production") return;
  assertStoreConfig();
}
