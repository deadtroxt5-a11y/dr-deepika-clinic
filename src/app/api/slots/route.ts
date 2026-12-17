import { NextResponse } from "next/server";
import { readDB } from "@/lib/store";

export const preferredRegion = "bom1";
import { generateSlots } from "@/lib/slots";

export const runtime = "nodejs";

/** GET /api/slots?date=YYYY-MM-DD&serviceId=... → free slots (IST labels, UTC instants) */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") || "";
  const serviceId = searchParams.get("serviceId") || "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Pass ?date=YYYY-MM-DD" }, { status: 400 });
  }
  const db = await readDB();
  const service = db.services.find((s) => s.id === serviceId);
  if (!service) return NextResponse.json({ error: "Unknown service" }, { status: 404 });

  const blocked = db.blockedDates.some((b) => b.date === date);
  const slots = generateSlots({
    dateStr: date, service,
    rules: db.availabilityRules,
    blockedDates: db.blockedDates,
    appointments: db.appointments,
  });
  return NextResponse.json({ date, serviceId, blocked, slots });
}
