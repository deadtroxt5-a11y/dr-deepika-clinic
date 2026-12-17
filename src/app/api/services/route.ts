import { NextResponse } from "next/server";
import { readDB } from "@/lib/store";

export const preferredRegion = "bom1";

export const runtime = "nodejs";

export async function GET() {
  const db = await readDB();
  return NextResponse.json({ services: db.services });
}
