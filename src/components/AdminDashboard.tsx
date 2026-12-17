"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays, MessageSquare, Clock3, CalendarX2, Mail, LogOut, Check, X,
  Loader2, Plus, Trash2, UserPlus, Video, Building2, RefreshCw,
} from "lucide-react";
import type { Appointment, AvailabilityRule, BlockedDate, Message, EmailLogEntry } from "@/lib/store";
import type { Service } from "@/lib/content";
import { WEEKDAYS } from "@/lib/content";
import { btnPrimary, btnSecondary } from "./ui";

interface AdminData {
  services: Service[];
  availabilityRules: AvailabilityRule[];
  blockedDates: BlockedDate[];
  appointments: Appointment[];
  messages: Message[];
  emailLog: EmailLogEntry[];
  counts: { upcoming: number; unhandledMessages: number };
}
interface Slot { startAt: string; label: string }

const IST = "Asia/Kolkata";
const fmtWhen = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: IST }).format(new Date(iso));
const fmtTime = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: IST }).format(new Date(iso));
const istToday = () => new Date().toLocaleDateString("en-CA", { timeZone: IST });

const STATUS_STYLE: Record<string, { fg: string; label: string }> = {
  confirmed: { fg: "#3F6657", label: "Confirmed" },
  pending: { fg: "#8A6D3B", label: "Pending" },
  cancelled: { fg: "#B3445B", label: "Cancelled" },
  completed: { fg: "#5B4B8A", label: "Completed" },
};

function H2({ icon: Icon, children }: { icon: typeof CalendarDays; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 font-display text-[1.35rem] font-medium text-forest">
      <Icon size={21} aria-hidden="true" className="text-deep-sage" />
      {children}
    </h2>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [rules, setRules] = useState<AvailabilityRule[]>([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/data", { cache: "no-store" });
      if (r.status === 401) { router.refresh(); return; }
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not load");
      setData(d); setRules(d.availabilityRules);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load dashboard."); }
  }, [router]);

  useEffect(() => { load(); }, [load]);

  async function call(url: string, opts: RequestInit, okMsg?: string) {
    setBusy(true); setError(""); setNotice("");
    try {
      const r = await fetch(url, { headers: { "Content-Type": "application/json" }, ...opts });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Something went wrong.");
      if (okMsg) setNotice(okMsg);
      return d;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      return null;
    } finally { setBusy(false); }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    router.refresh();
  }

  if (!data) {
    return <p className="flex items-center justify-center gap-2 py-16 text-muted-ink">{error || <><Loader2 size={19} aria-hidden="true" className="animate-spin" /> Loading dashboard…</>}</p>;
  }

  const now = Date.now();
  const upcoming = data.appointments.filter((a) => (a.status === "confirmed" || a.status === "pending") && new Date(a.startAt).getTime() >= now - 3600_000);
  const past = data.appointments.filter((a) => !upcoming.includes(a));

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[2rem] font-medium text-forest">Clinic dashboard</h1>
          <p className="mt-1 text-muted-ink">{data.counts.upcoming} upcoming session(s) · {data.counts.unhandledMessages} unhandled message(s)</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={load} className={btnSecondary}><RefreshCw size={17} aria-hidden="true" /> Refresh</button>
          <button type="button" onClick={logout} className={btnSecondary}><LogOut size={17} aria-hidden="true" /> Sign out</button>
        </div>
      </div>

      {notice ? <p className="bg-sage-light px-4 py-3 text-forest" role="status"><Check size={18} aria-hidden="true" className="mr-1 inline text-deep-sage" />{notice}</p> : null}
      {error ? <p className="bg-alert-rose/10 px-4 py-3 text-alert-rose" role="alert">{error}</p> : null}

      {/* ── Appointments ─────────────────────────────── */}
      <section aria-labelledby="adm-appts">
        <div id="adm-appts"><H2 icon={CalendarDays}>Appointments</H2></div>
        <div className="mt-5 space-y-3">
          {upcoming.length === 0 ? <p className="border border-sage/60 p-5 text-muted-ink">No upcoming appointments. New online bookings will appear here instantly.</p> : null}
          {upcoming.map((a) => (
            <article key={a.id} className="border border-sage/60 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-medium text-forest">{a.serviceName} <span className="text-base text-muted-ink">with {a.name}</span></p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-ink">
                    <span className="inline-flex items-center gap-1.5">{a.mode === "online" ? <Video size={15} aria-hidden="true" /> : <Building2 size={15} aria-hidden="true" />}{a.mode === "online" ? "Online" : "In-person"}</span>
                    <span>{fmtWhen(a.startAt)} – {new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: IST }).format(new Date(a.endAt))} IST</span>
                    <span>{a.source === "manual" ? "Manual booking" : "Booked online"}</span>
                  </p>
                  <p className="mt-1 text-sm text-muted-ink">{a.email} · {a.phone}</p>
                  {a.note ? <p className="mt-1.5 max-w-xl bg-sand/60 px-3 py-1.5 text-sm text-forest">“{a.note}”</p> : null}
                  <p className="mt-1.5 break-all text-xs text-muted-ink">Patient link: <a href={`/manage/${a.manageToken}`} className="text-deep-sage underline underline-offset-2">/manage/{a.manageToken.slice(0, 8)}…</a></p>
                </div>
                <span className="font-medium capitalize" style={{ color: STATUS_STYLE[a.status]?.fg }}>{STATUS_STYLE[a.status]?.label ?? a.status}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {a.status === "pending" ? <button type="button" disabled={busy} onClick={async () => { await call("/api/admin/appointments", { method: "POST", body: JSON.stringify({ action: "status", id: a.id, status: "confirmed" }) }, "Appointment confirmed — patient notified."); load(); }} className={btnPrimary}><Check size={16} aria-hidden="true" /> Confirm</button> : null}
                <button type="button" disabled={busy} onClick={async () => { await call("/api/admin/appointments", { method: "POST", body: JSON.stringify({ action: "status", id: a.id, status: "completed" }) }, "Marked as completed."); load(); }} className={btnSecondary}>Mark completed</button>
                <button type="button" disabled={busy} onClick={async () => { await call("/api/admin/appointments", { method: "POST", body: JSON.stringify({ action: "status", id: a.id, status: "cancelled" }) }, "Appointment cancelled — patient notified by email."); load(); }} className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-alert-rose px-6 font-medium text-alert-rose transition hover:bg-alert-rose/10 disabled:opacity-50"><X size={16} aria-hidden="true" /> Cancel</button>
              </div>
            </article>
          ))}
        </div>
        {past.length ? (
          <details className="mt-4 border border-sage/60 p-5">
            <summary className="cursor-pointer font-medium text-forest">Past &amp; cancelled ({past.length})</summary>
            <ul className="mt-3 space-y-2 text-sm text-muted-ink">
              {past.map((a) => <li key={a.id} className="flex flex-wrap justify-between gap-2 border-b border-sand pb-2 last:border-0"><span>{a.serviceName} · {a.name} · {fmtWhen(a.startAt)}</span><span className="capitalize">{a.status}</span></li>)}
            </ul>
          </details>
        ) : null}
      </section>

      {/* ── Manual booking ───────────────────────────── */}
      <ManualBooking services={data.services} onDone={async (msg) => { setNotice(msg); load(); }} onError={setError} />

      {/* ── Hours & blocked dates ────────────────────── */}
      <section aria-labelledby="adm-hours">
        <div id="adm-hours"><H2 icon={Clock3}>Clinic hours &amp; blocked dates</H2></div>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <form className="border border-sage/60 bg-white p-6" onSubmit={async (e: FormEvent) => {
            e.preventDefault();
            const d = await call("/api/admin/availability", { method: "PUT", body: JSON.stringify({ rules }) }, "Clinic hours saved. Booking slots updated everywhere.");
            if (d) setRules(d.availabilityRules);
          }}>
            <h3 className="font-display text-lg font-medium text-forest">Weekly hours (IST)</h3>
            <div className="mt-4 space-y-3">
              {rules.map((r, idx) => (
                <div key={r.weekday} className="flex flex-wrap items-center gap-2 border border-sage/50 px-3 py-2.5">
                  <label className="flex min-w-[118px] items-center gap-2 font-medium text-forest">
                    <input type="checkbox" checked={r.enabled} onChange={(e) => { const c = [...rules]; c[idx] = { ...c[idx], enabled: e.target.checked }; setRules(c); }} className="h-5 w-5 accent-[#14313B]" aria-label={`${WEEKDAYS[r.weekday]} open`} />
                    {WEEKDAYS[r.weekday]}
                  </label>
                  <input type="time" value={r.startTime} disabled={!r.enabled} aria-label={`${WEEKDAYS[r.weekday]} start`} className="field !w-auto !py-2 disabled:opacity-40"
                    onChange={(e) => { const c = [...rules]; c[idx] = { ...c[idx], startTime: e.target.value }; setRules(c); }} />
                  <span aria-hidden="true" className="text-muted-ink">–</span>
                  <input type="time" value={r.endTime} disabled={!r.enabled} aria-label={`${WEEKDAYS[r.weekday]} end`} className="field !w-auto !py-2 disabled:opacity-40"
                    onChange={(e) => { const c = [...rules]; c[idx] = { ...c[idx], endTime: e.target.value }; setRules(c); }} />
                  <label className="ml-auto flex items-center gap-1.5 text-sm text-muted-ink">
                    every <input type="number" min={15} max={180} step={5} value={r.slotLengthMin} disabled={!r.enabled} aria-label={`${WEEKDAYS[r.weekday]} slot minutes`} className="field !w-[76px] !py-2 disabled:opacity-40"
                      onChange={(e) => { const c = [...rules]; c[idx] = { ...c[idx], slotLengthMin: Number(e.target.value) }; setRules(c); }} /> min
                  </label>
                </div>
              ))}
            </div>
            <button type="submit" disabled={busy} className={`${btnPrimary} mt-5`}>Save hours</button>
          </form>

          <div className="border border-sage/60 bg-white p-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-medium text-forest"><CalendarX2 size={19} aria-hidden="true" className="text-deep-sage" /> Blocked dates (leave / holidays)</h3>
            <form className="mt-4 flex flex-wrap gap-2" onSubmit={async (e: FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const d = await call("/api/admin/blocked-dates", { method: "POST", body: JSON.stringify({ date: fd.get("date"), reason: fd.get("reason") }) }, "Date blocked — no slots will be offered.");
              if (d) { e.currentTarget.reset(); load(); }
            }}>
              <input name="date" type="date" required min={istToday()} className="field !w-auto" aria-label="Blocked date" />
              <input name="reason" className="field min-w-[140px] flex-1" placeholder="Reason (optional)" aria-label="Reason" />
              <button type="submit" disabled={busy} className={btnPrimary}><Plus size={17} aria-hidden="true" /> Block</button>
            </form>
            <ul className="mt-4 space-y-2 text-sm">
              {data.blockedDates.length === 0 ? <li className="text-muted-ink">No blocked dates.</li> : null}
              {data.blockedDates.map((b) => (
                <li key={b.date} className="flex items-center justify-between gap-3 border border-sage/50 px-4 py-2.5">
                  <span className="text-forest">{b.date}{b.reason ? <span className="text-muted-ink"> · {b.reason}</span> : null}</span>
                  <button type="button" aria-label={`Unblock ${b.date}`} disabled={busy} onClick={async () => { await call(`/api/admin/blocked-dates?date=${b.date}`, { method: "DELETE" }, "Date unblocked."); load(); }} className="inline-flex h-10 w-10 items-center justify-center rounded-full text-alert-rose hover:bg-alert-rose/10"><Trash2 size={17} aria-hidden="true" /></button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Messages ─────────────────────────────────── */}
      <section aria-labelledby="adm-msgs">
        <div id="adm-msgs"><H2 icon={MessageSquare}>Messages from the contact form</H2></div>
        <div className="mt-5 space-y-3">
          {data.messages.length === 0 ? <p className="border border-sage/60 p-5 text-muted-ink">No messages yet. Submissions from /contact will appear here.</p> : null}
          {data.messages.map((m) => (
            <article key={m.id} className={`border border-sage/60 bg-white p-5 ${m.handled ? "opacity-70" : ""}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium text-forest">{m.name} <span className="font-normal text-muted-ink">· {m.email}{m.phone ? ` · ${m.phone}` : ""}</span></p>
                <p className="text-sm text-muted-ink">{fmtTime(m.createdAt)}</p>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-forest/90">{m.message}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" disabled={busy} onClick={async () => { await call("/api/admin/messages", { method: "PATCH", body: JSON.stringify({ id: m.id, handled: !m.handled }) }); load(); }} className={btnSecondary}>{m.handled ? "Reopen" : "Mark handled"}</button>
                <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message to Dr Deepika Chandra Clinic")}`} className={btnSecondary}>Reply by email</a>
                <button type="button" disabled={busy} onClick={async () => { await call(`/api/admin/messages?id=${m.id}`, { method: "DELETE" }); load(); }} className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-5 font-medium text-alert-rose hover:bg-alert-rose/10"><Trash2 size={16} aria-hidden="true" /> Delete</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── Email log ────────────────────────────────── */}
      <section aria-labelledby="adm-email">
        <div id="adm-email"><H2 icon={Mail}>Email log</H2></div>
        <p className="mt-2 text-sm text-muted-ink">With Resend connected these are real sent emails; in local demo mode they are saved to <code>data/email-log.json</code>.</p>
        <div className="mt-4 space-y-2">
          {data.emailLog.length === 0 ? <p className="border border-sage/60 p-5 text-muted-ink">No emails sent yet.</p> : null}
          {data.emailLog.map((e) => (
            <details key={e.id} className="border border-sage/60 bg-white px-5 py-3.5">
              <summary className="cursor-pointer text-sm text-forest">
                <strong className="font-medium">{e.subject}</strong> <span className="text-muted-ink">→ {e.to} · {fmtTime(e.at)} · via {e.via}</span>
              </summary>
              <pre className="mt-3 whitespace-pre-wrap font-sans text-sm text-muted-ink">{e.body}</pre>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

function ManualBooking({ services, onDone, onError }: { services: Service[]; onDone: (msg: string) => void; onError: (m: string) => void }) {
  const [serviceId, setServiceId] = useState(services[0]?.id || "");
  const [mode, setMode] = useState<"online" | "in_person">("online");
  const [date, setDate] = useState(istToday());
  const [slots, setSlots] = useState<Slot[]>([]);
  const [startAt, setStartAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const service = services.find((s) => s.id === serviceId);

  useEffect(() => {
    if (!serviceId) return;
    setLoading(true); setStartAt("");
    fetch(`/api/slots?date=${date}&serviceId=${serviceId}`)
      .then((r) => r.json()).then((d) => setSlots(d.slots || [])).catch(() => setSlots([]))
      .finally(() => setLoading(false));
  }, [date, serviceId]);

  useEffect(() => { if (service?.mode === "online") setMode("online"); }, [service]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const r = await fetch("/api/admin/appointments", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create", serviceId, mode, startAt,
          name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone"), note: fd.get("note") || "",
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Could not create booking (slot may be taken).");
      onDone("Manual booking created — the patient has been emailed a confirmation with their private link.");
      e.currentTarget.reset();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not create booking.");
    } finally { setBusy(false); }
  }

  return (
    <section aria-labelledby="adm-manual">
      <div id="adm-manual"><H2 icon={UserPlus}>Add a manual booking</H2></div>
      <form onSubmit={submit} className="mt-5 border border-sage/60 bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="mb-service" className="mb-1.5 block font-medium text-forest">Session</label>
            <select id="mb-service" className="field" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
              {services.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.durationMin} min)</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="mb-mode" className="mb-1.5 block font-medium text-forest">Format</label>
            <select id="mb-mode" className="field" value={mode} disabled={service?.mode === "online"} onChange={(e) => setMode(e.target.value as "online" | "in_person")}>
              <option value="online">Online</option>
              <option value="in_person">In-person</option>
            </select>
          </div>
          <div>
            <label htmlFor="mb-date" className="mb-1.5 block font-medium text-forest">Date</label>
            <input id="mb-date" type="date" required min={istToday()} className="field" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label htmlFor="mb-slot" className="mb-1.5 block font-medium text-forest">Time (IST)</label>
            <select id="mb-slot" required className="field" value={startAt} onChange={(e) => setStartAt(e.target.value)}>
              <option value="">Select a free time…</option>
              {slots.map((s) => <option key={s.startAt} value={s.startAt}>{s.label}</option>)}
            </select>
            <p className="mt-1 text-xs text-muted-ink">{loading ? "Checking availability…" : slots.length === 0 ? "No free slots that day." : `${slots.length} free slot(s).`}</p>
          </div>
          <div>
            <label htmlFor="mb-name" className="mb-1.5 block font-medium text-forest">Patient name *</label>
            <input id="mb-name" name="name" required className="field" placeholder="Full name" />
          </div>
          <div>
            <label htmlFor="mb-phone" className="mb-1.5 block font-medium text-forest">Phone / WhatsApp *</label>
            <input id="mb-phone" name="phone" required type="tel" className="field" placeholder="+91 …" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="mb-email" className="mb-1.5 block font-medium text-forest">Email *</label>
            <input id="mb-email" name="email" required type="email" className="field" placeholder="patient@example.com" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="mb-note" className="mb-1.5 block font-medium text-forest">Note (optional)</label>
            <input id="mb-note" name="note" className="field" placeholder="Anything to know for scheduling" />
          </div>
        </div>
        <button type="submit" disabled={busy || !startAt} className={`${btnPrimary} mt-6`}>
          {busy ? <><Loader2 size={18} aria-hidden="true" className="animate-spin" /> Booking…</> : "Book & email patient"}
        </button>
      </form>
    </section>
  );
}
