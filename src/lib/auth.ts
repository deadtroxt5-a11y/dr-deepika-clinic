import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "clinic_admin";

/** Demo password — LOCAL DEVELOPMENT ONLY. In production the admin
 *  password MUST come from ADMIN_PASSWORD; if it is unset we fail closed
 *  (login impossible) rather than ever falling back to this public value. */
const DEMO_PASSWORD = "deepika-admin-demo";

export function adminPassword(): string | null {
  const configured = process.env.ADMIN_PASSWORD;
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") {
    console.error(
      "[clinic] ADMIN_PASSWORD is not set — admin login is DISABLED in production until it is configured (the public demo password is never accepted here)."
    );
    return null;
  }
  return DEMO_PASSWORD;
}

export function adminToken(): string {
  const pw = adminPassword();
  if (!pw) return ""; // never matches: isAdmin() compares against a 64-char hex token
  return createHmac("sha256", pw).update("dr-deepika-chandra-admin").digest("hex");
}

export function isAdmin(req: Request): boolean {
  const cookie = req.headers.get("cookie") || "";
  const match = cookie.split(";").map((s) => s.trim()).find((s) => s.startsWith(`${ADMIN_COOKIE}=`));
  if (!match) return false;
  const value = decodeURIComponent(match.slice(ADMIN_COOKIE.length + 1));
  const expected = adminToken();
  if (value.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}

export function checkPassword(pw: string): boolean {
  const expected = adminPassword();
  if (!expected) return false; // production without ADMIN_PASSWORD: fail closed
  const a = Buffer.from(pw);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
