"use client";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { useSearchParams } from "next/navigation";
import { Video, Building2, Check, AlertCircle, Loader2, ArrowLeft, ArrowRight, CalendarDays, Clock3 } from "lucide-react";
import type { Service } from "@/lib/content";
import { formatINR } from "@/lib/content";
import { btnPrimary, btnSecondary, SlideLabel } from "./ui";
import DrawCheck from "./DrawCheck";

interface Slot { startAt: string; endAt: string; label: string; endLabel: string }
interface Result { manageUrl: string; emailVia: string; serviceName: string; startAt: string; mode: string }

const IST = "Asia/Kolkata";
function istDateStr(d = new Date()): string {
  return d.toLocaleDateString("en-CA", { timeZone: IST }); // YYYY-MM-DD
}
function addDaysStr(dateStr: string, n: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function prettyDate(dateStr: string): string {
  return new Date(`${dateStr}T12:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}
function prettySlot(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hour12: true, timeZone: IST }).format(new Date(iso));
}

const STEPS = ["Session", "Date & time", "Your details", "Done"];

export default function BookingFlow() {
  const params = useSearchParams();
  const today = useMemo(() => istDateStr(), []);
  const [services, setServices] = useState<Service[]>([]);
  const [serviceId, setServiceId] = useState(params.get("service") || "");
  const [mode, setMode] = useState<"online" | "in_person">("online");
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [blocked, setBlocked] = useState(false);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: "", email: "", phone: "", note: "", consent: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const service = services.find((s) => s.id === serviceId);

  useEffect(() => {
    fetch("/api/services").then((r) => r.json()).then((d) => {
      setServices(d.services || []);
      setServiceId((cur) => cur || d.services?.[0]?.id || "");
    }).catch(() => setBanner("Could not load session types. Please refresh or WhatsApp us."));
  }, []);

  useEffect(() => {
    if (service && service.mode === "online") setMode("online");
  }, [service]);

  const loadSlots = useCallback(async (d: string, sid: string) => {
    if (!sid) return;
    setLoadingSlots(true); setSlots([]); setBlocked(false); setSlot(null);
    try {
      const r = await fetch(`/api/slots?date=${d}&serviceId=${sid}`);
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Could not load times");
      setSlots(data.slots || []); setBlocked(!!data.blocked);
    } catch (e) {
      setBanner(e instanceof Error ? e.message : "Could not load times. Please try again.");
    } finally { setLoadingSlots(false); }
  }, []);

  useEffect(() => { if (step >= 2 && serviceId) loadSlots(date, serviceId); }, [step, date, serviceId, loadSlots]);

  const nextDays = useMemo(() => Array.from({ length: 10 }, (_, i) => addDaysStr(today, i)), [today]);
  const maxDate = addDaysStr(today, 21);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!slot || !service) return;
    setSubmitting(true); setBanner(""); setErrors({});
    try {
      const res = await fetch("/api/appointments", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId, mode, startAt: slot.startAt,
          name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), note: form.note.trim(),
          consent: form.consent,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setBanner(data.error || "Something went wrong. Please try again.");
        if (data.code === "SLOT_TAKEN") { setStep(2); loadSlots(date, serviceId); }
        return;
      }
      setResult({ manageUrl: data.manageUrl, emailVia: data.emailVia, serviceName: data.appointment.serviceName, startAt: data.appointment.startAt, mode: data.appointment.mode });
      setStep(4);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setBanner("Could not reach the server. Please check your connection and try again.");
    } finally { setSubmitting(false); }
  }

  const err = (k: string) => errors[k] ? <p className="mt-1.5 text-sm text-alert-rose" role="alert">{errors[k]}</p> : null;
  const inputCls = "field";

  return (
    <div>
      <ol className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2" aria-label="Booking progress">
        {STEPS.map((label, i) => {
          const n = i + 1; const active = step === n; const done = step > n;
          return (
            <li key={label} className="flex items-center gap-3">
              <span aria-current={active ? "step" : undefined}
                className={`flex items-center gap-1.5 text-sm sm:text-base ${active ? "font-medium text-forest" : done ? "font-medium text-deep-sage" : "text-muted-ink"}`}>
                {done ? <Check size={16} aria-hidden="true" /> : null}
                {label}
              </span>
              {n < 4 ? <span aria-hidden="true" className="h-px w-6 bg-sage/60 sm:w-10" /> : null}
            </li>
          );
        })}
      </ol>
      <div aria-hidden="true" className="mb-8 h-px bg-sage">
        <div className="h-[2px] bg-terracotta transition-all duration-500" style={{ width: `${((step - 1) / 3) * 100}%` }} />
      </div>

      {banner ? (
        <p className="mb-5 flex items-start gap-2 bg-alert-rose/10 px-4 py-3 text-alert-rose" role="alert">
          <AlertCircle size={19} aria-hidden="true" className="mt-0.5 shrink-0" /> <span>{banner}</span>
        </p>
      ) : null}

      <div className="grid items-start gap-8 lg:grid-cols-[1.35fr_0.85fr]">
        <div>
      {step === 4 && result ? (
        <div className="border border-sage/60 bg-white p-8" role="status">
          <DrawCheck className="text-deep-sage" />
          <h2 className="mt-4 font-display text-3xl font-medium text-forest">You&rsquo;re booked</h2>
          <p className="mt-3 max-w-lg text-muted-ink">
            {result.serviceName} · {result.mode === "online" ? "Online" : "In-person"}<br />
            <strong className="font-medium text-forest">{prettySlot(result.startAt)}</strong> (IST)
          </p>
          <p className="mt-4 text-muted-ink">
            {result.emailVia === "resend"
              ? "A confirmation is on its way to your inbox — it includes a private link to cancel or reschedule."
              : "Demo mode: no email provider is connected yet, so your confirmation email was saved locally (data/email-log.json). Connect Resend to send real emails — see README."}
          </p>
          <div className="mt-6 max-w-lg border-t border-sage/60 pt-4">
            <p className="text-sm font-medium text-forest">Your private manage link (cancel / reschedule anytime):</p>
            <a href={result.manageUrl} className="mt-1 block break-all text-sm text-deep-sage underline underline-offset-4">{result.manageUrl}</a>
          </div>
          <p className="mt-5 text-sm text-muted-ink">Please arrive a few minutes early. For online sessions, joining details will follow by email/message.</p>
        </div>
      ) : step === 1 ? (
        <div className="border border-sage/60 bg-white p-7 sm:p-8">
          <fieldset>
            <legend className="font-display text-xl font-medium text-forest">1 · Choose your session</legend>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {services.map((s) => {
                const selected = s.id === serviceId;
                return (
                  <label key={s.id} className={`cursor-pointer border p-5 transition ${selected ? "border-tide bg-tide" : "border-sage/70 bg-white hover:border-sage"}`}>
                    <span className="flex items-start justify-between gap-3">
                      <input type="radio" name="service" value={s.id} checked={selected} onChange={() => setServiceId(s.id)} className="mt-1.5 h-5 w-5 shrink-0 accent-[#1B2E28]" />
                      <span className="flex-1">
                        <span className={`block font-display text-lg leading-snug font-medium ${selected ? "text-cream" : "text-forest"}`}>{s.name}</span>
                        <span className={`mt-1 block text-sm ${selected ? "text-[#D5D1C8]" : "text-muted-ink"}`}>{s.durationMin} minutes · {s.mode === "both" ? "Online or in-person" : s.mode === "online" ? "Online" : "In-person"}</span>
                      </span>
                      <span className={`shrink-0 font-display text-lg ${selected ? "text-cream" : "text-deep-sage"}`}>{formatINR(s.priceInr)}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className="font-display text-xl font-medium text-forest">2 · How would you like to meet?</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Session format">
              {([
                { v: "online" as const, label: "Online (video)", sub: "From a private space at home", icon: Video, disabled: service?.mode === "in_person" },
                { v: "in_person" as const, label: "In-person", sub: "At the clinic", icon: Building2, disabled: service?.mode === "online" },
              ]).map((o) => (
                <label key={o.v} className={`flex cursor-pointer items-center gap-4 border p-5 transition ${mode === o.v ? "border-tide bg-tide" : "border-sage/70 bg-white hover:border-sage"} ${o.disabled ? "cursor-not-allowed opacity-40" : ""}`}>
                  <input type="radio" name="mode" value={o.v} checked={mode === o.v} disabled={o.disabled} onChange={() => setMode(o.v)} className="h-5 w-5 shrink-0 accent-[#14313B]" />
                  <o.icon size={24} aria-hidden="true" className={`shrink-0 ${mode === o.v ? "text-cream" : "text-deep-sage"}`} />
                  <span><span className={`block font-medium ${mode === o.v ? "text-cream" : "text-forest"}`}>{o.label}</span><span className={`block text-sm ${mode === o.v ? "text-cream/70" : "text-muted-ink"}`}>{o.sub}{o.disabled ? " — not offered for this session" : ""}</span></span>
                </label>
              ))}
            </div>
          </fieldset>

          <button type="button" disabled={!serviceId} onClick={() => setStep(2)} className={`${btnPrimary} mt-8 w-full sm:w-auto`}>
            <SlideLabel>Continue · Date &amp; time <ArrowRight size={18} aria-hidden="true" /></SlideLabel>
          </button>
        </div>
      ) : step === 2 ? (
        <div className="border border-sage/60 bg-white p-7 sm:p-8">
          <h2 className="font-display text-xl font-medium text-forest">3 · Pick a date &amp; time <span className="text-base text-muted-ink">(IST)</span></h2>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Quick date choices">
            {nextDays.map((d) => (
              <button key={d} type="button" onClick={() => setDate(d)} aria-pressed={date === d}
                className={`min-h-[48px] border px-4 text-sm font-medium transition ${date === d ? "border-tide bg-tide text-cream" : "border-sage/70 bg-white text-forest hover:bg-sage-light/60"}`}>
                {d === today ? "Today" : prettyDate(d)}
              </button>
            ))}
          </div>
          <div className="mt-5 max-w-xs">
            <label htmlFor="bk-date" className="mb-1.5 block font-medium text-forest">Or choose a date</label>
            <input id="bk-date" type="date" min={today} max={maxDate} value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
          </div>

          <div className="mt-7" aria-live="polite">
            {loadingSlots ? (
              <>
                <span className="sr-only">Loading available times…</span>
                <div aria-hidden="true" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="skeleton h-[56px] border border-sage/50" />
                  ))}
                </div>
              </>
            ) : blocked ? (
              <p className="border border-sage/60 p-5 text-muted-ink">The clinic is on leave / fully blocked on this date. Please choose another day.</p>
            ) : slots.length === 0 ? (
              <p className="border border-sage/60 p-5 text-muted-ink">No sessions available on this date — Sundays and holidays are closed, and taken times disappear instantly. Please try another date.</p>
            ) : (
              <>
                <p className="flex items-center gap-2 font-medium text-forest"><Clock3 size={18} aria-hidden="true" className="text-deep-sage" /> Available times · {prettyDate(date)}</p>
                <div key={`${date}-${serviceId}`} className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Available times">
                  {slots.map((s, i) => (
                    <div key={s.startAt} className="slot-enter" style={{ "--slot-i": i } as CSSProperties}>
                      <label className={`slot-btn flex min-h-[56px] cursor-pointer flex-col items-center justify-center border px-3 text-center ${slot?.startAt === s.startAt ? "border-tide bg-tide py-3.5 text-cream ring-2 ring-terracotta ring-offset-1" : "border-sage/90 bg-white py-2 text-forest hover:border-forest/40"}`}>
                        <input type="radio" name="slot" className="sr-only" checked={slot?.startAt === s.startAt} onChange={() => setSlot(s)} aria-label={`${s.label} to ${s.endLabel}`} />
                        <span className="font-medium">{s.label}</span>
                        <span className={`text-xs ${slot?.startAt === s.startAt ? "text-cream/70" : "text-muted-ink"}`}>until {s.endLabel}</span>
                      </label>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => setStep(1)} className={btnSecondary}><ArrowLeft size={17} aria-hidden="true" /> Back</button>
            <button type="button" disabled={!slot} onClick={() => setStep(3)} className={btnPrimary}>
              <SlideLabel>Continue · Your details <ArrowRight size={18} aria-hidden="true" /></SlideLabel>
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="border border-sage/60 bg-white p-7 sm:p-8">
          <h2 className="font-display text-xl font-medium text-forest">4 · Your details</h2>
          {slot && service ? (
            <p className="mt-3 flex items-start gap-2 border border-sage/60 px-4 py-3 text-forest">
              <CalendarDays size={18} aria-hidden="true" className="mt-1 shrink-0 text-deep-sage" />
              <span><strong className="font-medium">{service.name}</strong> ({mode === "online" ? "Online" : "In-person"}) · {prettySlot(slot.startAt)} IST · {formatINR(service.priceInr)}</span>
            </p>
          ) : null}
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="bk-name" className="mb-1.5 block font-medium text-forest">Full name *</label>
              <input id="bk-name" required autoComplete="name" placeholder="Your full name" className={inputCls} value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={!!errors.name} />
              {err("name")}
            </div>
            <div>
              <label htmlFor="bk-phone" className="mb-1.5 block font-medium text-forest">Phone / WhatsApp *</label>
              <input id="bk-phone" required type="tel" autoComplete="tel" placeholder="+91 …" className={inputCls} value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} aria-invalid={!!errors.phone} />
              {err("phone")}
            </div>
          </div>
          <div className="mt-5">
            <label htmlFor="bk-email" className="mb-1.5 block font-medium text-forest">Email *</label>
            <input id="bk-email" required type="email" autoComplete="email" placeholder="you@example.com" className={inputCls} value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} aria-invalid={!!errors.email} />
            <p className="mt-1.5 text-sm text-muted-ink">Your confirmation, reminder and private cancel/reschedule link are sent here.</p>
            {err("email")}
          </div>
          <div className="mt-5">
            <label htmlFor="bk-note" className="mb-1.5 block font-medium text-forest">Anything we should know? <span className="font-normal text-muted-ink">(optional)</span></label>
            <textarea id="bk-note" rows={3} maxLength={500} placeholder="Preferred language, accessibility needs, or a line about what's bringing you…" className={`${inputCls} min-h-[96px]`} value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })} />
            <p className="mt-1.5 text-sm text-muted-ink">Please keep clinical details for the session itself — this note is only for scheduling. ({form.note.length}/500)</p>
            {err("note")}
          </div>
          <div className="mt-6">
            <label htmlFor="bk-consent" className="flex min-h-[48px] cursor-pointer items-start gap-3 border border-sage/60 px-4 py-3">
              <input id="bk-consent" type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                className="mt-1 h-5 w-5 shrink-0 accent-[#14313B]" aria-invalid={!!errors.consent} />
              <span>I consent to Dr Deepika Chandra Clinic using my contact details to arrange and remind me about this appointment, as described in the <a href="/privacy" className="font-medium text-deep-sage underline underline-offset-4">Privacy Policy</a>. *</span>
            </label>
            {err("consent")}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => setStep(2)} className={btnSecondary}><ArrowLeft size={17} aria-hidden="true" /> Back</button>
            <button type="submit" disabled={submitting || !slot} className={btnPrimary}>
              <SlideLabel>
                {submitting ? <><Loader2 size={19} aria-hidden="true" className="animate-spin" /> Booking…</> : <><Check size={18} aria-hidden="true" /> Confirm booking</>}
              </SlideLabel>
            </button>
          </div>
          <p className="mt-4 text-sm text-muted-ink">Demo note: this local build stores bookings in <code>data/clinic.json</code>. Connect Supabase + Resend (README) for the live clinic setup.</p>
        </form>
      )}
        </div>

        <aside aria-label="Booking summary" className="rounded-2xl border border-sage bg-[#FBF9F5] p-6 shadow-[var(--shadow-soft)] sm:p-7 lg:sticky lg:top-24">
          <p className="text-xs font-medium text-terracotta">Booking summary</p>
          <h2 className="mt-1.5 font-display text-2xl font-medium text-forest">
            {service ? service.name : "Select a session"}
          </h2>
          <dl className="mt-5 space-y-3 border-y border-sage/80 py-4 text-sm">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-muted-ink">Format</dt>
              <dd className="font-medium text-forest">{mode === "online" ? "Online (video)" : "In-person (clinic)"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-muted-ink">Duration</dt>
              <dd className="font-medium text-forest">{service ? `${service.durationMin} minutes` : "—"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-muted-ink">Date</dt>
              <dd className="font-medium text-forest">{step >= 2 ? prettyDate(date) : "Next step"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-muted-ink">Time (IST)</dt>
              <dd className="font-medium text-forest">{slot ? `${slot.label} – ${slot.endLabel}` : "Not selected yet"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-sage/60 pt-3">
              <dt className="text-muted-ink">Session fee</dt>
              <dd className="font-display text-lg font-medium text-forest">{service ? formatINR(service.priceInr) : "—"}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-muted-ink">
            No card details collected here. Confirmation and a private one-click reschedule/cancel link arrive by email.
          </p>
        </aside>
      </div>
    </div>
  );
}
