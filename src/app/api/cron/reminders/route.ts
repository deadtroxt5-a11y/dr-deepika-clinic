import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/store";

export const preferredRegion = "bom1";
import { sendEmail, reminderEmail } from "@/lib/email";

export const runtime = "nodejs";

/**
 * 24-hour reminder runner. Called hourly by GitHub Actions
 * (.github/workflows/reminders.yml) with header `x-cron-secret`.
 * Sends each reminder exactly once (remindedAt flag).
 */
async function handler(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const provided = req.headers.get("x-cron-secret") || req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (provided !== secret) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await readDB();
  const now = Date.now();
  const windowStart = now + 23 * 3600_000;
  const windowEnd = now + 25 * 3600_000;
  let sent = 0;
  for (const a of db.appointments) {
    if (a.status !== "confirmed" || a.remindedAt) continue;
    const t = new Date(a.startAt).getTime();
    if (t >= windowStart && t <= windowEnd) {
      const r = await sendEmail(reminderEmail(a));
      if (r.via !== "failed") { a.remindedAt = new Date().toISOString(); sent++; }
    }
  }
  if (sent) { try { await writeDB(db); } catch { /* local-only concern */ } }
  return NextResponse.json({ ok: true, sent, checkedAt: new Date().toISOString() });
}

export async function POST(req: Request) { return handler(req); }
export async function GET(req: Request) { return handler(req); }
