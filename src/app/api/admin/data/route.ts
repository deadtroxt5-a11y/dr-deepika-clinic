import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { readDB, readEmailLog } from "@/lib/store";

export const preferredRegion = "bom1";

export const runtime = "nodejs";

export async function GET(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDB();
  const appointments = [...db.appointments].sort((a, b) => a.startAt.localeCompare(b.startAt));
  const messages = [...db.messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const emailLog = readEmailLog().slice(-30).reverse();
  return NextResponse.json({
    services: db.services,
    availabilityRules: db.availabilityRules,
    blockedDates: [...db.blockedDates].sort((a, b) => a.date.localeCompare(b.date)),
    appointments,
    messages,
    emailLog,
    counts: {
      upcoming: appointments.filter((a) => a.status === "confirmed" && new Date(a.startAt) >= new Date()).length,
      unhandledMessages: messages.filter((m) => !m.handled).length,
    },
  });
}
