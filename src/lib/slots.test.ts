import { describe, it, expect } from "vitest";
import { generateSlots, isStartFree, weekdayOf } from "./slots";
import { SERVICES } from "./content";
import type { AvailabilityRule, BlockedDate, Appointment } from "./store";

const service = SERVICES.find((s) => s.id === "individual-therapy")!; // 50 min
const MONDAY = "2025-09-01"; // a Monday
const BEFORE = new Date("2025-08-31T00:00:00Z");

const rules: AvailabilityRule[] = [
  { weekday: 1, startTime: "10:00", endTime: "12:00", slotLengthMin: 50, enabled: true },
];

function appt(partial: Partial<Appointment>): Appointment {
  return {
    id: "a1", serviceId: service.id, serviceName: service.name, durationMin: 50,
    startAt: "2025-09-01T04:30:00.000Z", endAt: "2025-09-01T05:20:00.000Z", // 10:00–10:50 IST
    name: "Test Patient", email: "test@example.com", phone: "9999999999", note: "",
    mode: "online", status: "confirmed", manageToken: "tok", source: "online",
    createdAt: "2025-08-01T00:00:00Z",
    ...partial,
  };
}

describe("weekdayOf", () => {
  it("2025-09-01 is a Monday (1)", () => {
    expect(weekdayOf(MONDAY)).toBe(1);
  });
});

describe("generateSlots", () => {
  it("generates 50-min slots inside the Mon 10:00–12:00 window", () => {
    const slots = generateSlots({ dateStr: MONDAY, service, rules, blockedDates: [], appointments: [], now: BEFORE });
    expect(slots.map((s) => s.label)).toEqual(["10:00 AM", "10:50 AM"]);
  });

  it("returns [] for a blocked date", () => {
    const blocked: BlockedDate[] = [{ date: MONDAY, reason: "Leave" }];
    expect(generateSlots({ dateStr: MONDAY, service, rules, blockedDates: blocked, appointments: [], now: BEFORE })).toEqual([]);
  });

  it("returns [] when the weekday rule is disabled", () => {
    const off: AvailabilityRule[] = [{ ...rules[0], enabled: false }];
    expect(generateSlots({ dateStr: MONDAY, service, rules: off, blockedDates: [], appointments: [], now: BEFORE })).toEqual([]);
  });

  it("excludes past slots (now = 10:30 IST that day)", () => {
    const slots = generateSlots({ dateStr: MONDAY, service, rules, blockedDates: [], appointments: [], now: new Date("2025-09-01T05:00:00Z") });
    expect(slots.map((s) => s.label)).toEqual(["10:50 AM"]);
  });

  it("excludes slots overlapping a confirmed appointment", () => {
    const slots = generateSlots({ dateStr: MONDAY, service, rules, blockedDates: [], appointments: [appt({})], now: BEFORE });
    expect(slots.map((s) => s.label)).toEqual(["10:50 AM"]);
  });

  it("does NOT exclude slots overlapping a cancelled appointment", () => {
    const slots = generateSlots({ dateStr: MONDAY, service, rules, blockedDates: [], appointments: [appt({ status: "cancelled" })], now: BEFORE });
    expect(slots.map((s) => s.label)).toEqual(["10:00 AM", "10:50 AM"]);
  });

  it("drops a slot that would run past the end of the window", () => {
    const short: AvailabilityRule[] = [{ ...rules[0], endTime: "11:00" }];
    const slots = generateSlots({ dateStr: MONDAY, service, rules: short, blockedDates: [], appointments: [], now: BEFORE });
    expect(slots.map((s) => s.label)).toEqual(["10:00 AM"]);
  });
});

describe("isStartFree", () => {
  const existing = appt({});
  it("is false for a taken start", () => {
    expect(isStartFree({ startAtISO: existing.startAt, service, rules, blockedDates: [], appointments: [existing], now: BEFORE })).toBe(false);
  });
  it("is true for a free start", () => {
    expect(isStartFree({ startAtISO: "2025-09-01T05:20:00.000Z", service, rules, blockedDates: [], appointments: [existing], now: BEFORE })).toBe(true); // 10:50 IST
  });
  it("is true for the appointment's own start when excluded (reschedule)", () => {
    expect(isStartFree({ startAtISO: existing.startAt, service, rules, blockedDates: [], appointments: [existing], now: BEFORE, excludeAppointmentId: existing.id })).toBe(true);
  });
  it("is false on a blocked date", () => {
    expect(isStartFree({ startAtISO: "2025-09-01T05:20:00.000Z", service, rules, blockedDates: [{ date: MONDAY, reason: "" }], appointments: [], now: BEFORE })).toBe(false);
  });
});
