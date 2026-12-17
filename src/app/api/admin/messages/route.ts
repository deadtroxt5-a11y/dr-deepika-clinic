import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { readDB, writeDB } from "@/lib/store";

export const preferredRegion = "bom1";

export const runtime = "nodejs";

const patchSchema = z.object({ id: z.string().min(1), handled: z.boolean() });
const unauth = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });

export async function PATCH(req: Request) {
  if (!isAdmin(req)) return unauth();
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body" }, { status: 400 }); }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 422 });
  const db = await readDB();
  const msg = db.messages.find((m) => m.id === parsed.data.id);
  if (!msg) return NextResponse.json({ error: "Message not found" }, { status: 404 });
  msg.handled = parsed.data.handled;
  try { await writeDB(db); } catch { return NextResponse.json({ error: "Storage unavailable" }, { status: 503 }); }
  return NextResponse.json({ ok: true, message: msg });
}

export async function DELETE(req: Request) {
  if (!isAdmin(req)) return unauth();
  const id = new URL(req.url).searchParams.get("id") || "";
  const db = await readDB();
  db.messages = db.messages.filter((m) => m.id !== id);
  try { await writeDB(db); } catch { return NextResponse.json({ error: "Storage unavailable" }, { status: 503 }); }
  return NextResponse.json({ ok: true });
}
