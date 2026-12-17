import { NextResponse } from "next/server";
import { z } from "zod";
import { readDB, writeDB } from "@/lib/store";

export const preferredRegion = "bom1";
import { isStartFree } from "@/lib/slots";
import { sendEmail, bookingConfirmation, cancellationEmail, manageUrl } from "@/lib/email";

export const runtime = "nodejs";

const actionSchema = z.object({
  token: z.string().min(1),
  action: z.enum(["cancel", "reschedule"]),
  startAt: z.string().datetime().optional(),
});

async function findByToken(token: string) {
  const db = await readDB();
  return { db, appt: db.appointments.find((a) => a.manageToken === token) };
}

/** GET /api/manage?token=… → the appointment for this private link. */
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") || "";
  if (!token) return NextResponse.json({ error: "Missing link token" }, { status: 400 });
  const { appt } = await findByToken(token);
  if (!appt) return NextResponse.json({ error: "This link is invalid or has expired." }, { status: 404 });
  return NextResponse.json({
    appointment: {
      id: appt.id, serviceId: appt.serviceId, serviceName: appt.serviceName, durationMin: appt.durationMin,
      startAt: appt.startAt, endAt: appt.endAt, mode: appt.mode, status: appt.status, name: appt.name,
    },
  });
}

/** POST /api/manage {token, action} — cancel or reschedule. A cancelled
 *  appointment can never be acted on again (single-use in effect). */
export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body" }, { status: 400 }); }
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 422 });
  const { token, action, startAt } = parsed.data;

  const { db, appt } = await findByToken(token);
  if (!appt) return NextResponse.json({ error: "This link is invalid or has expired." }, { status: 404 });
  if (appt.status === "cancelled" || appt.status === "completed") {
    return NextResponse.json({ error: "This appointment is no longer active. Please book a new session if you need one." }, { status: 409 });
  }

  if (action === "cancel") {
    appt.status = "cancelled";
    try { await writeDB(db); } catch { return NextResponse.json({ error: "Could not update. Please contact the clinic." }, { status: 503 }); }
    await sendEmail(cancellationEmail(appt));
    await sendEmail({
      to: process.env.DOCTOR_EMAIL || process.env.ADMIN_EMAIL || "hello@drdeepikachandra.in",
      subject: `Cancelled: ${appt.serviceName} — ${appt.name}`,
      text: `${appt.name} cancelled their ${appt.serviceName} session (${appt.startAt}) via their email link.`,
    });
    return NextResponse.json({ ok: true, status: "cancelled" });
  }

  // reschedule
  if (!startAt) return NextResponse.json({ error: "Please choose a new time" }, { status: 422 });
  const service = db.services.find((s) => s.id === appt.serviceId);
  if (!service) return NextResponse.json({ error: "Session type not found" }, { status: 404 });
  const free = isStartFree({
    startAtISO: startAt, service,
    rules: db.availabilityRules, blockedDates: db.blockedDates, appointments: db.appointments,
    excludeAppointmentId: appt.id,
  });
  if (!free) return NextResponse.json({ error: "That time was just taken. Please choose another slot.", code: "SLOT_TAKEN" }, { status: 409 });

  const start = new Date(startAt);
  appt.startAt = start.toISOString();
  appt.endAt = new Date(start.getTime() + appt.durationMin * 60_000).toISOString();
  appt.status = "confirmed";
  delete appt.remindedAt;
  try { await writeDB(db); } catch { return NextResponse.json({ error: "Could not update. Please contact the clinic." }, { status: 503 }); }
  await sendEmail(bookingConfirmation(appt));
  return NextResponse.json({ ok: true, status: appt.status, startAt: appt.startAt, manageUrl: manageUrl(appt.manageToken) });
}
