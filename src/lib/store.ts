import fs from "node:fs";
import path from "node:path";
import { SERVICES, type Service } from "./content";
import { supabaseAdmin } from "./supabase";
import { assertStoreConfig, storeBackend } from "./store-config";

export { assertStoreConfig, storeBackend, type StoreBackend } from "./store-config";

/**
 * Data store — one DB shape, two backends selected by environment:
 *
 *   DATA_STORE=json      Local development only: JSON file in ./data
 *                        (auto-seeded). NEVER used implicitly in production.
 *   DATA_STORE=supabase  Postgres via supabase/schema.sql (service-role
 *                        key, server-only). Mirrors the JSON shape 1:1.
 *
 * Default when DATA_STORE is unset: production → supabase, otherwise json.
 * In production the store FAILS CLEARLY (assertStoreConfig, called at
 * startup from instrumentation.ts and on every Supabase read) when the
 * Supabase keys are missing — it never silently falls back to writing
 * files on a production filesystem.
 *
 * Times are stored as UTC ISO strings; date fields are IST calendar dates.
 */

export interface AvailabilityRule {
  weekday: number; // 0 Sun … 6 Sat (IST calendar day)
  startTime: string; // "HH:mm" IST
  endTime: string;
  slotLengthMin: number;
  enabled: boolean;
}

export interface BlockedDate {
  date: string; // YYYY-MM-DD (IST)
  reason: string;
}

export type AppointmentStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface Appointment {
  id: string;
  serviceId: string;
  serviceName: string;
  durationMin: number;
  startAt: string; // ISO UTC
  endAt: string; // ISO UTC
  name: string;
  email: string;
  phone: string;
  note: string;
  mode: "online" | "in_person";
  status: AppointmentStatus;
  manageToken: string;
  source: "online" | "manual";
  createdAt: string;
  remindedAt?: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
  handled: boolean;
}

export interface DB {
  services: Service[];
  availabilityRules: AvailabilityRule[];
  blockedDates: BlockedDate[];
  appointments: Appointment[];
  messages: Message[];
}

/* ── Shared defaults ──────────────────────────────────────────────────── */

function defaultRules(): AvailabilityRule[] {
  const r = (weekday: number, startTime: string, endTime: string, enabled = true): AvailabilityRule => ({
    weekday, startTime, endTime, slotLengthMin: 50, enabled,
  });
  return [
    r(0, "10:00", "14:00", false),
    r(1, "10:00", "18:00"),
    r(2, "10:00", "18:00"),
    r(3, "10:00", "18:00"),
    r(4, "10:00", "18:00"),
    r(5, "10:00", "18:00"),
    r(6, "10:00", "14:00"),
  ];
}

function seed(): DB {
  return {
    services: SERVICES,
    availabilityRules: defaultRules(),
    blockedDates: [],
    appointments: [],
    messages: [],
  };
}

/* ── JSON backend (local development only) ────────────────────────────── */

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "clinic.json");
const EMAIL_LOG_PATH = path.join(DATA_DIR, "email-log.json");

function readDBJson(): DB {
  try {
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const db = JSON.parse(raw) as DB;
    if (!db.services?.length) db.services = SERVICES;
    return db;
  } catch {
    const db = seed();
    writeDBJson(db);
    return db;
  }
}

function writeDBJson(db: DB): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

/* ── Supabase backend ─────────────────────────────────────────────────── */

type Row = Record<string, unknown>;

const iso = (v: unknown): string => new Date(String(v)).toISOString();

function rowToService(r: Row): Service {
  return {
    id: String(r.id),
    name: String(r.name),
    description: String(r.description ?? ""),
    features: Array.isArray(r.features) ? (r.features as string[]) : [],
    durationMin: Number(r.duration_min),
    priceInr: Number(r.price_inr),
    mode: r.mode as Service["mode"],
  };
}
function serviceToRow(s: Service): Row {
  return {
    id: s.id, name: s.name, description: s.description, features: s.features,
    duration_min: s.durationMin, price_inr: s.priceInr, mode: s.mode,
  };
}
function rowToRule(r: Row): AvailabilityRule {
  return {
    weekday: Number(r.weekday),
    startTime: String(r.start_time),
    endTime: String(r.end_time),
    slotLengthMin: Number(r.slot_length_min),
    enabled: Boolean(r.enabled),
  };
}
function ruleToRow(r: AvailabilityRule): Row {
  return {
    weekday: r.weekday, start_time: r.startTime, end_time: r.endTime,
    slot_length_min: r.slotLengthMin, enabled: r.enabled,
  };
}
function rowToAppointment(r: Row): Appointment {
  return {
    id: String(r.id),
    serviceId: String(r.service_id),
    serviceName: String(r.service_name),
    durationMin: Number(r.duration_min),
    startAt: iso(r.start_at),
    endAt: iso(r.end_at),
    name: String(r.name),
    email: String(r.email),
    phone: String(r.phone ?? ""),
    note: String(r.note ?? ""),
    mode: r.mode as Appointment["mode"],
    status: r.status as AppointmentStatus,
    manageToken: String(r.manage_token),
    source: r.source as Appointment["source"],
    createdAt: iso(r.created_at),
    remindedAt: r.reminded_at ? iso(r.reminded_at) : undefined,
  };
}
function appointmentToRow(a: Appointment): Row {
  return {
    id: a.id, service_id: a.serviceId, service_name: a.serviceName,
    duration_min: a.durationMin, start_at: a.startAt, end_at: a.endAt,
    name: a.name, email: a.email, phone: a.phone, note: a.note,
    mode: a.mode, status: a.status, manage_token: a.manageToken,
    source: a.source, reminded_at: a.remindedAt ?? null, created_at: a.createdAt,
  };
}
function rowToMessage(r: Row): Message {
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    phone: String(r.phone ?? ""),
    message: String(r.message),
    createdAt: iso(r.created_at),
    handled: Boolean(r.handled),
  };
}
function messageToRow(m: Message): Row {
  return {
    id: m.id, name: m.name, email: m.email, phone: m.phone,
    message: m.message, handled: m.handled, created_at: m.createdAt,
  };
}

async function readDBSupabase(): Promise<DB> {
  assertStoreConfig();
  const sb = supabaseAdmin();
  const [services, rules, blocked, appointments, messages] = await Promise.all([
    sb.from("services").select("*"),
    sb.from("availability_rules").select("*").order("weekday", { ascending: true }),
    sb.from("blocked_dates").select("*"),
    sb.from("appointments").select("*"),
    sb.from("messages").select("*"),
  ]);
  for (const r of [services, rules, blocked, appointments, messages]) {
    if (r.error) throw new Error(`[clinic] Supabase read failed: ${r.error.message}`);
  }
  const svc = ((services.data ?? []) as Row[]).map(rowToService);
  const rul = ((rules.data ?? []) as Row[]).map(rowToRule);
  return {
    services: svc.length ? svc : SERVICES,
    availabilityRules: rul.length ? rul : defaultRules(),
    blockedDates: ((blocked.data ?? []) as Row[]).map((b) => ({
      date: String(b.date).slice(0, 10),
      reason: String(b.reason ?? ""),
    })),
    appointments: ((appointments.data ?? []) as Row[]).map(rowToAppointment),
    messages: ((messages.data ?? []) as Row[]).map(rowToMessage),
  };
}

async function must(p: PromiseLike<{ error: { message: string } | null }>, what: string): Promise<void> {
  const { error } = await p;
  if (error) throw new Error(`[clinic] Supabase write failed (${what}): ${error.message}`);
}

/** Delete rows whose id is no longer in the DB (admin deletions). Ids are
 *  always crypto.randomUUID() values; anything unexpected skips the prune
 *  rather than building an unsafe filter string. */
async function pruneMissing(
  sb: ReturnType<typeof supabaseAdmin>,
  table: "appointments" | "messages",
  keepIds: string[]
): Promise<void> {
  if (!keepIds.every((id) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))) {
    console.warn(`[clinic] Skipping ${table} prune: unexpected id shape in DB.`);
    return;
  }
  if (keepIds.length === 0) {
    await must(sb.from(table).delete().neq("id", "00000000-0000-0000-0000-000000000000"), `${table} clear`);
    return;
  }
  const list = keepIds.map((id) => `"${id}"`).join(",");
  await must(sb.from(table).delete().not("id", "in", `(${list})`), `${table} prune`);
}

async function writeDBSupabase(db: DB): Promise<void> {
  assertStoreConfig();
  const sb = supabaseAdmin();
  // Services first: appointments.service_id has an FK to services.id.
  await must(sb.from("services").upsert(db.services.map(serviceToRow), { onConflict: "id" }), "services upsert");
  await must(
    sb.from("availability_rules").upsert(db.availabilityRules.map(ruleToRow), { onConflict: "weekday" }),
    "availability_rules upsert"
  );
  // Blocked dates are a small table: replace wholesale.
  await must(sb.from("blocked_dates").delete().gte("date", "0001-01-01"), "blocked_dates clear");
  if (db.blockedDates.length) {
    await must(
      sb.from("blocked_dates").insert(db.blockedDates.map((b) => ({ date: b.date, reason: b.reason }))),
      "blocked_dates insert"
    );
  }
  if (db.appointments.length) {
    await must(sb.from("appointments").upsert(db.appointments.map(appointmentToRow), { onConflict: "id" }), "appointments upsert");
  }
  await pruneMissing(sb, "appointments", db.appointments.map((a) => a.id));
  if (db.messages.length) {
    await must(sb.from("messages").upsert(db.messages.map(messageToRow), { onConflict: "id" }), "messages upsert");
  }
  await pruneMissing(sb, "messages", db.messages.map((m) => m.id));
}

/* ── Public API ───────────────────────────────────────────────────────── */

export async function readDB(): Promise<DB> {
  return storeBackend() === "supabase" ? readDBSupabase() : readDBJson();
}

export async function writeDB(db: DB): Promise<void> {
  if (storeBackend() === "supabase") return writeDBSupabase(db);
  writeDBJson(db);
}

/* ── Email log (local demo only — NEVER writes files in production) ──── */

export interface EmailLogEntry {
  id: string;
  to: string;
  subject: string;
  body: string;
  at: string;
  via: "resend" | "local-log";
}

function emailLogIsFileBacked(): boolean {
  return storeBackend() === "json" && process.env.NODE_ENV !== "production";
}

export function appendEmailLog(entry: EmailLogEntry): void {
  if (!emailLogIsFileBacked()) {
    // Production (or Supabase backend): stdout only — no filesystem writes.
    console.info(`[email-log] ${entry.at} to=${entry.to} subject=${JSON.stringify(entry.subject)} via=${entry.via}`);
    return;
  }
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    let log: EmailLogEntry[] = [];
    try {
      log = JSON.parse(fs.readFileSync(EMAIL_LOG_PATH, "utf8")) as EmailLogEntry[];
    } catch { /* start fresh */ }
    log.push(entry);
    fs.writeFileSync(EMAIL_LOG_PATH, JSON.stringify(log.slice(-200), null, 2), "utf8");
  } catch {
    /* read-only fs (e.g. some serverless hosts): emails still return ok */
  }
}

export function readEmailLog(): EmailLogEntry[] {
  if (!emailLogIsFileBacked()) return [];
  try {
    return JSON.parse(fs.readFileSync(EMAIL_LOG_PATH, "utf8")) as EmailLogEntry[];
  } catch {
    return [];
  }
}
