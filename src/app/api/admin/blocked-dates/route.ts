import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { readDB, writeDB } from "@/lib/store";

export const preferredRegion = "bom1";

export const runtime = "nodejs";

const createSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  reason: z.string().trim().max(120).default(""),
});

const unauth = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });

export async function POST(req: Request) {
  if (!isAdmin(req)) return unauth();
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body" }, { status: 400 }); }
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid date", fieldErrors: parsed.error.flatten().fieldErrors }, { status: 422 });
  const db = await readDB();
  if (!db.blockedDates.some((b) => b.date === parsed.data.date)) {
    db.blockedDates.push({ date: parsed.data.date, reason: parsed.data.reason });
  }
  try { await writeDB(db); } catch { return NextResponse.json({ error: "Storage unavailable" }, { status: 503 }); }
  return NextResponse.json({ ok: true, blockedDates: db.blockedDates }, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!isAdmin(req)) return unauth();
  const date = new URL(req.url).searchParams.get("date") || "";
  const db = await readDB();
  db.blockedDates = db.blockedDates.filter((b) => b.date !== date);
  try { await writeDB(db); } catch { return NextResponse.json({ error: "Storage unavailable" }, { status: 503 }); }
  return NextResponse.json({ ok: true, blockedDates: db.blockedDates });
}
