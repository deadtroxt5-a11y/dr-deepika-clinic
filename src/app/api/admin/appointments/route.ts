import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { readDB, writeDB, type Appointment } from "@/lib/store";

export const preferredRegion = "bom1";
import { isStartFree } from "@/lib/slots";
import { manualBookingSchema } from "@/lib/validation";
import { sendEmail, bookingConfirmation, cancellationEmail, manageUrl } from "@/lib/email";

export const runtime = "nodejs";

const actionSchema = z.object({
  action: z.enum(["create", "status", "reschedule"]),
  id: z.string().optional(),
  status: z.enum(["pending", "confirmed", "cancelled", "completed"]).optional(),
  startAt: z.string().datetime().optional(),
  // create payload
  serviceId: z.string().optional(),
  mode: z.enum(["online", "in_person"]).optional(),
  name: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  note: z.string().optional().default(""),
});

function unauthorized() { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }

export async function POST(req: Request) {
  if (!isAdmin(req)) return unauthorized();
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body" }, { status: 400 }); }
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid action" }, { status: 422 });
  const d = parsed.data;

  const db = await readDB();

  if (d.action === "create") {
    const manual = manualBookingSchema.safeParse({
      serviceId: d.serviceId, mode: d.mode, startAt: d.startAt,
      name: d.name, email: d.email, phone: d.phone, note: d.note ?? "", consent: true,
    });
    if (!manual.success) {
      return NextResponse.json({ error: "Check the highlighted fields", fieldErrors: manual.error.flatten().fieldErrors }, { status: 422 });
    }
    const m = manual.data;
    const service = db.services.find((s) => s.id === m.serviceId);
    if (!service) return NextResponse.json({ error: "Unknown session type" }, { status: 404 });
    const free = isStartFree({
      startAtISO: m.startAt, service,
      rules: db.availabilityRules, blockedDates: db.blockedDates, appointments: db.appointments,
    });
    if (!free) return NextResponse.json({ error: "That time is already taken or outside clinic hours.", code: "SLOT_TAKEN" }, { status: 409 });
    const start = new Date(m.startAt);
    const appt: Appointment = {
      id: crypto.randomUUID(), serviceId: service.id, serviceName: service.name,
      durationMin: service.durationMin, startAt: start.toISOString(),
      endAt: new Date(start.getTime() + service.durationMin * 60_000).toISOString(),
      name: m.name, email: m.email, phone: m.phone, note: m.note || "",
      mode: m.mode, status: "confirmed", manageToken: crypto.randomUUID(),
      source: "manual", createdAt: new Date().toISOString(),
    };
    db.appointments.push(appt);
    try { await writeDB(db); } catch { return NextResponse.json({ error: "Storage unavailable" }, { status: 503 }); }
    const sent = await sendEmail(bookingConfirmation(appt));
    return NextResponse.json({ ok: true, appointment: appt, manageUrl: manageUrl(appt.manageToken), emailVia: sent.via }, { status: 201 });
  }

  const appt = db.appointments.find((a) => a.id === d.id);
  if (!appt) return NextResponse.json({ error: "Appointment not found" }, { status: 404 });

  if (d.action === "status") {
    if (!d.status) return NextResponse.json({ error: "Missing status" }, { status: 422 });
    appt.status = d.status;
    if (d.status === "confirmed") delete appt.remindedAt;
    try { await writeDB(db); } catch { return NextResponse.json({ error: "Storage unavailable" }, { status: 503 }); }
    if (d.status === "cancelled") await sendEmail(cancellationEmail(appt));
    if (d.status === "confirmed") await sendEmail(bookingConfirmation(appt));
    return NextResponse.json({ ok: true, appointment: appt });
  }

  // reschedule (admin)
  if (!d.startAt) return NextResponse.json({ error: "Choose a new time" }, { status: 422 });
  const service = db.services.find((s) => s.id === appt.serviceId);
  if (!service) return NextResponse.json({ error: "Session type not found" }, { status: 404 });
  const free = isStartFree({
    startAtISO: d.startAt, service,
    rules: db.availabilityRules, blockedDates: db.blockedDates, appointments: db.appointments,
    excludeAppointmentId: appt.id,
  });
  if (!free) return NextResponse.json({ error: "That time is taken or outside clinic hours.", code: "SLOT_TAKEN" }, { status: 409 });
  const start = new Date(d.startAt);
  appt.startAt = start.toISOString();
  appt.endAt = new Date(start.getTime() + appt.durationMin * 60_000).toISOString();
  appt.status = "confirmed";
  delete appt.remindedAt;
  try { await writeDB(db); } catch { return NextResponse.json({ error: "Storage unavailable" }, { status: 503 }); }
  await sendEmail(bookingConfirmation(appt));
  return NextResponse.json({ ok: true, appointment: appt });
}
