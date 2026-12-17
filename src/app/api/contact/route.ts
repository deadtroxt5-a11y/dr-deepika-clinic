import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { readDB, writeDB } from "@/lib/store";

export const preferredRegion = "bom1";
import { contactSchema } from "@/lib/validation";
import { sendEmail } from "@/lib/email";

export const runtime = "nodejs";

/**
 * Turnstile verification. Fail CLOSED in production: if the secret key is
 * missing when NODE_ENV=production the submission is REJECTED (the route
 * answers 503 before storing anything) — a misconfigured deploy must never
 * silently accept unprotected submissions. Verification is skipped only
 * in development when no secret is configured (local demo; the honeypot
 * still protects the form there).
 */
async function verifyTurnstile(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      console.error("[contact] TURNSTILE_SECRET_KEY is not set in production — rejecting submission (fail closed).");
      return false;
    }
    return true; // local development only
  }
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await res.json()) as { success?: boolean };
    return !!data.success;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body" }, { status: 400 }); }

  // Honeypot check BEFORE schema validation (the schema would reject a
  // filled honeypot with a tell-tale 422). Bots get a fake success and
  // nothing is stored — they learn nothing.
  const rawWebsite = (body as { website?: unknown } | null)?.website;
  if (typeof rawWebsite === "string" && rawWebsite.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }
  const d = parsed.data;

  // Fail closed in production: no Turnstile secret configured → reject
  // with a clear 503 instead of accepting unprotected submissions.
  if (process.env.NODE_ENV === "production" && !process.env.TURNSTILE_SECRET_KEY) {
    console.error("[contact] TURNSTILE_SECRET_KEY is not set in production — rejecting submission (fail closed). Set TURNSTILE_SECRET_KEY and NEXT_PUBLIC_TURNSTILE_SITE_KEY.");
    return NextResponse.json(
      { error: "We couldn't accept that just now. Please WhatsApp or call the clinic instead." },
      { status: 503 }
    );
  }

  if (!(await verifyTurnstile(d.turnstileToken))) {
    return NextResponse.json({ error: "Spam check failed. Please try again." }, { status: 403 });
  }

  const db = await readDB();
  db.messages.push({
    id: randomUUID(), name: d.name, email: d.email, phone: d.phone || "",
    message: d.message, createdAt: new Date().toISOString(), handled: false,
  });
  try { await writeDB(db); } catch { /* still try to email below */ }

  await sendEmail({
    to: process.env.DOCTOR_EMAIL || process.env.ADMIN_EMAIL || "hello@drdeepikachandra.in",
    subject: `New website message from ${d.name}`,
    text: [
      `Name: ${d.name}`, `Email: ${d.email}`, d.phone ? `Phone: ${d.phone}` : null, ``, d.message, ``,
      `View all messages in the admin dashboard: /admin`,
    ].filter(Boolean).join("\n"),
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
