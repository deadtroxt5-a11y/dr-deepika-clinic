import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { readDB, writeDB } from "@/lib/store";

export const preferredRegion = "bom1";
import { availabilityRuleSchema } from "@/lib/validation";

export const runtime = "nodejs";

const bodySchema = z.object({ rules: z.array(availabilityRuleSchema).length(7) });

export async function PUT(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body" }, { status: 400 }); }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid hours", fieldErrors: parsed.error.flatten().fieldErrors }, { status: 422 });

  const rules = parsed.data.rules;
  const seen = new Set<number>();
  for (const r of rules) {
    if (seen.has(r.weekday)) return NextResponse.json({ error: "Each weekday must appear exactly once" }, { status: 422 });
    seen.add(r.weekday);
    if (r.enabled && r.endTime <= r.startTime) return NextResponse.json({ error: "End time must be after start time" }, { status: 422 });
  }

  const db = await readDB();
  db.availabilityRules = [...rules].sort((a, b) => a.weekday - b.weekday);
  try { await writeDB(db); } catch { return NextResponse.json({ error: "Storage unavailable" }, { status: 503 }); }
  return NextResponse.json({ ok: true, availabilityRules: db.availabilityRules });
}
