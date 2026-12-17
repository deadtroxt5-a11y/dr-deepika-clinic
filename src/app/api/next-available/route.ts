import { NextResponse } from "next/server";
import { readDB } from "@/lib/store";
import { addDays, generateSlots, istToday } from "@/lib/slots";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const preferredRegion = "bom1";

/** GET /api/next-available?serviceId=intro-call
 *
 *  The earliest free slot for a session type (default: the free intro
 *  call), scanning up to 60 days ahead with exactly ONE store read per
 *  cache miss. Responses are cached in memory for 60s and are
 *  CDN-cacheable (s-maxage=60, stale-while-revalidate=59). At worst the
 *  answer is a minute stale — /book always re-checks the exact slot
 *  before confirming, so a stale peek can never cause a double booking. */
interface CacheEntry {
  at: number;
  serviceId: string;
  body: unknown;
}
let cache: CacheEntry | null = null;
const TTL_MS = 60_000;
const SCAN_DAYS = 60;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const serviceId = searchParams.get("serviceId") || "intro-call";
  const headers = { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=59" };

  const now = Date.now();
  if (cache && cache.serviceId === serviceId && now - cache.at < TTL_MS) {
    return NextResponse.json(cache.body, { headers });
  }

  const db = await readDB(); // exactly one store read per cache miss
  const service = db.services.find((s) => s.id === serviceId);
  if (!service) return NextResponse.json({ error: "Unknown session type" }, { status: 404 });

  const today = istToday();
  let found: { date: string; startAt: string; endAt: string; label: string; endLabel: string } | null = null;
  for (let i = 0; i <= SCAN_DAYS && !found; i++) {
    const date = addDays(today, i);
    const slots = generateSlots({
      dateStr: date,
      service,
      rules: db.availabilityRules,
      blockedDates: db.blockedDates,
      appointments: db.appointments,
    });
    if (slots.length) found = { date, ...slots[0] };
  }

  const body = found
    ? {
        available: true,
        serviceId,
        date: found.date,
        startAt: found.startAt,
        endAt: found.endAt,
        label: found.label,
        endLabel: found.endLabel,
      }
    : { available: false, serviceId };
  cache = { at: now, serviceId, body };
  return NextResponse.json(body, { headers });
}
