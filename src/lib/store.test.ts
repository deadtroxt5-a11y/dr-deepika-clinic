import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { SERVICES } from "./content";
import type { Appointment, DB, Message } from "./store";

/**
 * Supabase backend tests against an in-memory fake of the client API the
 * store actually uses (select/order/upsert/insert/delete chains). This
 * verifies row↔domain mapping, FK-safe write order, pruning, and error
 * propagation — everything except the live PostgREST round-trip.
 */
type Row = Record<string, unknown>;
interface Call { table: string; op: string; payload?: unknown }

const fake = vi.hoisted(() => {
  const tables: Record<string, Row[]> = {};
  const calls: Call[] = [];
  let failUpsertOn: { table: string; message: string } | null = null;

  function reset() {
    for (const k of Object.keys(tables)) delete tables[k];
    calls.length = 0;
    failUpsertOn = null;
  }
  const keyOf = (r: Row) => String(r.id ?? r.weekday ?? "");

  function builder(table: string) {
    let op = "select";
    let payload: Row[] = [];
    let filter: ((r: Row) => boolean) | null = null;
    const api = {
      select: () => { op = "select"; return api; },
      order: () => api,
      upsert: (rows: Row[]) => { op = "upsert"; payload = rows; return api; },
      insert: (rows: Row[]) => { op = "insert"; payload = rows; return api; },
      delete: () => { op = "delete"; return api; },
      gte: (col: string, val: string) => { filter = (r) => String(r[col]) >= val; return api; },
      neq: (col: string, val: string) => { filter = (r) => String(r[col]) !== val; return api; },
      not: (_col: string, _op: string, list: string) => {
        const ids = list.replace(/^\(|\)$/g, "").split(",").map((s) => s.replace(/^"|"$/g, ""));
        filter = (r) => !ids.includes(String(r.id));
        return api;
      },
      then: (resolve: (v: { data: Row[] | null; error: { message: string } | null }) => void) => {
        calls.push({ table, op, payload });
        const arr = (tables[table] ??= []);
        if (op === "select") { resolve({ data: [...arr], error: null }); return; }
        if (op === "upsert") {
          if (failUpsertOn && failUpsertOn.table === table) {
            const { message } = failUpsertOn; failUpsertOn = null;
            resolve({ data: null, error: { message } }); return;
          }
          for (const row of payload) {
            const i = arr.findIndex((r) => keyOf(r) === keyOf(row));
            if (i >= 0) arr[i] = row; else arr.push(row);
          }
          resolve({ data: null, error: null }); return;
        }
        if (op === "insert") { arr.push(...payload); resolve({ data: null, error: null }); return; }
        if (op === "delete") {
          const keep = filter ? arr.filter((r) => !filter!(r)) : [];
          tables[table] = keep;
          resolve({ data: null, error: null }); return;
        }
        resolve({ data: null, error: null });
      },
    };
    return api;
  }

  return {
    tables, calls, reset,
    client: { from: (t: string) => builder(t) },
    failUpsert: (table: string, message: string) => { failUpsertOn = { table, message }; },
  };
});

vi.mock("./supabase", () => ({
  supabaseAdmin: () => fake.client,
  supabaseConfigured: () => true,
}));

import { readDB, writeDB, storeBackend, assertStoreConfig } from "./store";

const APPT_ID = "11111111-2222-4333-8444-555555555555";
const MSG_ID = "22222222-3333-4444-8555-666666666666";

const appt: Appointment = {
  id: APPT_ID, serviceId: "intro-call", serviceName: "Free intro call", durationMin: 15,
  startAt: "2026-12-20T04:30:00.000Z", endAt: "2026-12-20T04:45:00.000Z",
  name: "Test Person", email: "test@example.com", phone: "9999999999", note: "",
  mode: "online", status: "confirmed", manageToken: "tok-abc",
  source: "online", createdAt: "2026-12-14T00:00:00.000Z", remindedAt: undefined,
};
const msg: Message = {
  id: MSG_ID, name: "Msg Person", email: "m@example.com", phone: "",
  message: "Hello", createdAt: "2026-12-14T00:00:00.000Z", handled: false,
};

function sampleDB(): DB {
  return {
    services: SERVICES.map((s) => ({ ...s })),
    availabilityRules: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
      weekday,
      startTime: weekday === 6 ? "10:00" : "10:00",
      endTime: weekday === 0 ? "10:00" : weekday === 6 ? "14:00" : "18:00",
      slotLengthMin: weekday === 0 ? 30 : 15,
      enabled: weekday !== 0,
    })),
    blockedDates: [{ date: "2026-12-25", reason: "Holiday" }],
    appointments: [{ ...appt }],
    messages: [{ ...msg }],
  };
}

beforeEach(() => {
  vi.stubEnv("DATA_STORE", "supabase");
  vi.stubEnv("SUPABASE_URL", "http://localhost:54321");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-service-key");
  fake.reset();
});
afterEach(() => vi.unstubAllEnvs());

describe("backend selection", () => {
  it("honours DATA_STORE", () => {
    expect(storeBackend()).toBe("supabase");
    vi.stubEnv("DATA_STORE", "json");
    expect(storeBackend()).toBe("json");
  });
  it("defaults to supabase in production, json otherwise", () => {
    vi.stubEnv("DATA_STORE", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(storeBackend()).toBe("supabase");
    vi.stubEnv("NODE_ENV", "test");
    expect(storeBackend()).toBe("json");
  });
  it("assertStoreConfig throws a clear error when keys are missing", () => {
    vi.stubEnv("SUPABASE_URL", "");
    expect(() => assertStoreConfig()).toThrow(/SUPABASE_URL \/ SUPABASE_SERVICE_ROLE_KEY are not set/);
    vi.stubEnv("DATA_STORE", "json");
    expect(() => assertStoreConfig()).not.toThrow();
  });
});

describe("supabase readDB", () => {
  it("maps snake_case rows to domain objects", async () => {
    fake.tables["services"] = [{
      id: "intro-call", name: "Free intro call", description: "d", features: ["a"],
      duration_min: 15, price_inr: 0, mode: "both",
    }];
    fake.tables["availability_rules"] = [{
      weekday: 1, start_time: "10:00", end_time: "18:00", slot_length_min: 15, enabled: true,
    }];
    fake.tables["blocked_dates"] = [{ date: "2026-12-25T00:00:00Z", reason: "Holiday" }];
    fake.tables["appointments"] = [{
      id: APPT_ID, service_id: "intro-call", service_name: "Free intro call", duration_min: 15,
      start_at: "2026-12-20T04:30:00.000Z", end_at: "2026-12-20T04:45:00.000Z",
      name: "Test Person", email: "test@example.com", phone: null, note: null,
      mode: "online", status: "confirmed", manage_token: "tok-abc", source: "online",
      reminded_at: null, created_at: "2026-12-14T00:00:00.000Z",
    }];
    fake.tables["messages"] = [{
      id: MSG_ID, name: "Msg Person", email: "m@example.com", phone: "", message: "Hello",
      handled: false, created_at: "2026-12-14T00:00:00.000Z",
    }];

    const db = await readDB();
    expect(db.services[0]).toMatchObject({ id: "intro-call", durationMin: 15, priceInr: 0 });
    expect(db.availabilityRules[0]).toEqual({
      weekday: 1, startTime: "10:00", endTime: "18:00", slotLengthMin: 15, enabled: true,
    });
    expect(db.blockedDates).toEqual([{ date: "2026-12-25", reason: "Holiday" }]);
    expect(db.appointments[0]).toMatchObject({
      id: APPT_ID, serviceId: "intro-call", manageToken: "tok-abc", phone: "", note: "",
    });
    expect(db.appointments[0].remindedAt).toBeUndefined();
    expect(db.messages[0]).toMatchObject({ id: MSG_ID, handled: false });
  });

  it("falls back to default services/rules when tables are empty", async () => {
    const db = await readDB();
    expect(db.services.length).toBe(SERVICES.length);
    expect(db.availabilityRules.length).toBe(7);
    expect(db.appointments).toEqual([]);
  });
});

describe("supabase writeDB", () => {
  it("round-trips: write then read returns the same DB", async () => {
    const db = sampleDB();
    await writeDB(db);
    const back = await readDB();
    expect(back).toEqual(db);
  });

  it("upserts services before appointments (FK-safe order)", async () => {
    await writeDB(sampleDB());
    const svcIdx = fake.calls.findIndex((c) => c.table === "services" && c.op === "upsert");
    const apptIdx = fake.calls.findIndex((c) => c.table === "appointments" && c.op === "upsert");
    expect(svcIdx).toBeGreaterThanOrEqual(0);
    expect(apptIdx).toBeGreaterThan(svcIdx);
    const apptCall = fake.calls[apptIdx];
    const rows = apptCall.payload as Row[];
    expect(rows[0]).toMatchObject({ service_id: "intro-call", manage_token: "tok-abc" });
    expect(rows[0]).not.toHaveProperty("serviceId");
  });

  it("prunes appointments/messages removed from the DB", async () => {
    const db = sampleDB();
    await writeDB(db);
    expect(fake.tables["appointments"]).toHaveLength(1);

    const shrunk: DB = { ...db, appointments: [], messages: [] };
    await writeDB(shrunk);
    expect(fake.tables["appointments"]).toHaveLength(0);
    expect(fake.tables["messages"]).toHaveLength(0);
  });

  it("propagates the no-overlap constraint error (route maps it to 409)", async () => {
    fake.failUpsert("appointments", 'duplicate key value violates unique constraint "appointments_no_overlap"');
    await expect(writeDB(sampleDB())).rejects.toThrow(/appointments_no_overlap/);
  });
});
