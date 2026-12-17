import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import type { AvailabilityRule, BlockedDate, Appointment } from "./store";
import type { Service } from "./content";

export const IST = "Asia/Kolkata";

export interface Slot {
  startAt: string; // ISO UTC
  endAt: string; // ISO UTC
  label: string; // "10:00" IST
  endLabel: string;
}

export function istToday(now = new Date()): string {
  return formatInTimeZone(now, IST, "yyyy-MM-dd");
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** JS weekday (0 Sun..6 Sat) for an IST calendar date string. Pure calendar math. */
export function weekdayOf(dateStr: string): number {
  return new Date(`${dateStr}T12:00:00Z`).getUTCDay();
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}
function toHHMM(mins: number): string {
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
}

const ACTIVE = new Set(["pending", "confirmed"]);

/**
 * Free slots for one IST calendar date + service.
 * Excludes: blocked dates, disabled days, past times, and any slot
 * overlapping an existing active appointment.
 */
export function generateSlots(opts: {
  dateStr: string;
  service: Service;
  rules: AvailabilityRule[];
  blockedDates: BlockedDate[];
  appointments: Appointment[];
  now?: Date;
}): Slot[] {
  const { dateStr, service, rules, blockedDates, appointments, now = new Date() } = opts;
  if (blockedDates.some((b) => b.date === dateStr)) return [];

  const rule = rules.find((r) => r.weekday === weekdayOf(dateStr));
  if (!rule || !rule.enabled) return [];

  const duration = service.durationMin;
  const step = Math.max(15, Math.min(rule.slotLengthMin || duration, duration));
  const startMin = toMinutes(rule.startTime);
  const endMin = toMinutes(rule.endTime);
  const slots: Slot[] = [];

  for (let t = startMin; t + duration <= endMin; t += step) {
    const startZoned = `${dateStr}T${toHHMM(t)}:00`;
    const startAt = fromZonedTime(startZoned, IST);
    if (startAt.getTime() <= now.getTime()) continue;
    const endAt = new Date(startAt.getTime() + duration * 60_000);

    const clash = appointments.some(
      (a) =>
        ACTIVE.has(a.status) &&
        new Date(a.startAt).getTime() < endAt.getTime() &&
        startAt.getTime() < new Date(a.endAt).getTime()
    );
    if (clash) continue;

    slots.push({
      startAt: startAt.toISOString(),
      endAt: endAt.toISOString(),
      label: formatInTimeZone(startAt, IST, "hh:mm a"),
      endLabel: formatInTimeZone(endAt, IST, "hh:mm a"),
    });
  }
  return slots;
}

/** Is this exact start still free for this service? (Server-side re-check before booking.) */
export function isStartFree(opts: {
  startAtISO: string;
  service: Service;
  rules: AvailabilityRule[];
  blockedDates: BlockedDate[];
  appointments: Appointment[];
  now?: Date;
  excludeAppointmentId?: string;
}): boolean {
  const dateStr = formatInTimeZone(new Date(opts.startAtISO), IST, "yyyy-MM-dd");
  const appointments = opts.excludeAppointmentId
    ? opts.appointments.filter((a) => a.id !== opts.excludeAppointmentId)
    : opts.appointments;
  const slots = generateSlots({ dateStr, ...opts, appointments });
  return slots.some((s) => s.startAt === new Date(opts.startAtISO).toISOString());
}

export function formatISTTitle(iso: string): string {
  return formatInTimeZone(new Date(iso), IST, "EEEE, d MMMM yyyy · hh:mm a");
}
