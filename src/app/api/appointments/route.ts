import { NextResponse } from "next/server";
import { readDB, writeDB, type Appointment } from "@/lib/store";

export const preferredRegion = "bom1";
import { isStartFree } from "@/lib/slots";
import { bookingSchema } from "@/lib/validation";
import { sendEmail, bookingConfirmation, doctorAlert, manageUrl } from "@/lib/email";

export const runtime = "nodejs";

/** POST /api/appointments — create a booking. Re-checks the slot server-side,
 *  so double booking is rejected even if two people click simultaneously
 *  (production Postgres adds a partial unique index as the hard guarantee). */
export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body" }, { status: 400 }); }

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }
  const d = parsed.data;

  // Read → check → write. The isStartFree check gives an instant 409; in
  // production the Postgres exclusion constraint (appointments_no_overlap)
  // is the hard backstop and is mapped to the same 409 below. (In local
  // JSON mode the store bodies run synchronously inside this process, so
  // a second request still cannot interleave between check and write.)
  const db = await readDB();
  const service = db.services.find((s) => s.id === d.serviceId);
  if (!service) return NextResponse.json({ error: "Unknown session type" }, { status: 404 });
  if (service.mode !== "both" && service.mode !== d.mode) {
    return NextResponse.json({ error: `This session is ${service.mode === "online" ? "online" : "in-person"} only` }, { status: 422 });
  }
  const free = isStartFree({
    startAtISO: d.startAt, service,
    rules: db.availabilityRules, blockedDates: db.blockedDates, appointments: db.appointments,
  });
  if (!free) {
    return NextResponse.json(
      { error: "That time was just taken. Please choose another slot.", code: "SLOT_TAKEN" },
      { status: 409 }
    );
  }

  const start = new Date(d.startAt);
  const appt: Appointment = {
    id: crypto.randomUUID(),
    serviceId: service.id,
    serviceName: service.name,
    durationMin: service.durationMin,
    startAt: start.toISOString(),
    endAt: new Date(start.getTime() + service.durationMin * 60_000).toISOString(),
    name: d.name, email: d.email, phone: d.phone, note: d.note || "",
    mode: d.mode,
    status: "confirmed",
    manageToken: crypto.randomUUID(),
    source: "online",
    createdAt: new Date().toISOString(),
  };
  db.appointments.push(appt);
  try {
    await writeDB(db);
  } catch (e) {
    if (e instanceof Error && e.message.includes("appointments_no_overlap")) {
      return NextResponse.json(
        { error: "That time was just taken. Please choose another slot.", code: "SLOT_TAKEN" },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Booking storage is unavailable right now. Please WhatsApp or call us to book." }, { status: 503 });
  }

  const confirm = await sendEmail(bookingConfirmation(appt));
  const alert = await sendEmail(doctorAlert(appt));

  return NextResponse.json({
    ok: true,
    appointment: { id: appt.id, serviceName: appt.serviceName, startAt: appt.startAt, endAt: appt.endAt, mode: appt.mode, status: appt.status },
    manageToken: appt.manageToken,
    manageUrl: manageUrl(appt.manageToken),
    emailVia: confirm.via === "resend" || alert.via === "resend" ? "resend" : "local-log",
  }, { status: 201 });
}
