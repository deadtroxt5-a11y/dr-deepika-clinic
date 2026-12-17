"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Loader2, AlertCircle, CheckCircle2, Video, Building2, CalendarX2, CalendarClock } from "lucide-react";
import { btnPrimary, btnSecondary, SlideLabel } from "./ui";

interface Appt {
  id: string; serviceId: string; serviceName: string; durationMin: number;
  startAt: string; endAt: string; mode: string; status: string; name: string;
}
interface Slot { startAt: string; endAt: string; label: string; endLabel: string }

const IST = "Asia/Kolkata";
function prettySlot(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hour12: true, timeZone: IST }).format(new Date(iso));
}
function istToday(): string { return new Date().toLocaleDateString("en-CA", { timeZone: IST }); }

export default function ManageFlow({ token }: { token: string }) {
  const [appt, setAppt] = useState<Appt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [showReschedule, setShowReschedule] = useState(false);
  const [date, setDate] = useState(istToday());
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`/api/manage?token=${encodeURIComponent(token)}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "This link is invalid.");
      setAppt(d.appointment); setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load this appointment.");
    } finally { setLoading(false); }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const loadSlots = useCallback(async (d: string) => {
    if (!appt) return;
    setLoadingSlots(true); setSlots([]);
    try {
      const r = await fetch(`/api/slots?date=${d}&serviceId=${appt.serviceId}`);
      const data = await r.json();
      if (r.ok) setSlots(data.slots || []);
    } catch { /* keep empty state message */ }
    finally { setLoadingSlots(false); }
  }, [appt]);

  useEffect(() => { if (showReschedule) loadSlots(date); }, [showReschedule, date, loadSlots]);

  async function act(body: Record<string, unknown>) {
    setBusy(true); setNotice(""); setError("");
    try {
      const r = await fetch("/api/manage", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, ...body }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Something went wrong. Please try again.");
      return d;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      return null;
    } finally { setBusy(false); }
  }

  async function cancel() {
    const d = await act({ action: "cancel" });
    if (d) { setNotice("Your appointment has been cancelled. A confirmation has been sent to your email."); setConfirmingCancel(false); await load(); }
  }

  async function reschedule(startAt: string) {
    const d = await act({ action: "reschedule", startAt });
    if (d) { setNotice(`Rescheduled! Your new time is ${prettySlot(d.startAt)}. A fresh confirmation is on its way to your email.`); setShowReschedule(false); await load(); }
  }

  if (loading) return <p className="flex items-center justify-center gap-2 py-16 text-muted-ink"><Loader2 size={20} aria-hidden="true" className="animate-spin" /> Loading your appointment…</p>;

  if (!appt) {
    return (
      <div className="mx-auto max-w-lg border border-sage/60 bg-white p-8" role="alert">
        <AlertCircle size={44} aria-hidden="true" className="text-alert-rose" />
        <h1 className="mt-4 font-display text-2xl font-medium text-forest">We couldn&rsquo;t find this appointment</h1>
        <p className="mt-2 text-muted-ink">{error || "This link may be invalid."} If you think this is a mistake, please contact the clinic — or book a fresh session below.</p>
        <div className="mt-6"><Link href="/book" className={btnPrimary}><SlideLabel>Book a session</SlideLabel></Link></div>
      </div>
    );
  }

  const active = appt.status === "confirmed" || appt.status === "pending";

  return (
    <div className="mx-auto max-w-xl">
      <div className="border border-sage/60 bg-white p-7 sm:p-8">
        <p className="text-sm font-medium text-terracotta">Your appointment</p>
        <h1 className="mt-2 font-display text-[1.7rem] leading-snug font-medium text-forest">{appt.serviceName}</h1>
        <p className="mt-2 flex items-center gap-2 text-muted-ink">
          {appt.mode === "online" ? <Video size={18} aria-hidden="true" className="text-deep-sage" /> : <Building2 size={18} aria-hidden="true" className="text-deep-sage" />}
          {appt.mode === "online" ? "Online session" : "In-person at the clinic"}
        </p>
        <p className="mt-1 flex items-center gap-2 text-muted-ink"><CalendarDays size={18} aria-hidden="true" className="text-deep-sage" /> {prettySlot(appt.startAt)} – {new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: IST }).format(new Date(appt.endAt))} IST</p>
        <p className={`mt-3 font-medium capitalize ${appt.status === "cancelled" ? "text-alert-rose" : "text-deep-sage"}`}>
          {appt.status === "cancelled" ? "Cancelled" : appt.status === "completed" ? "Completed" : "Confirmed"}
        </p>

        {notice ? <p className="mt-5 flex items-start gap-2 bg-sage-light px-4 py-3 text-forest" role="status"><CheckCircle2 size={19} aria-hidden="true" className="mt-0.5 shrink-0 text-deep-sage" /> {notice}</p> : null}
        {error ? <p className="mt-5 flex items-start gap-2 bg-alert-rose/10 px-4 py-3 text-alert-rose" role="alert"><AlertCircle size={19} aria-hidden="true" className="mt-0.5 shrink-0" /> {error}</p> : null}

        {active ? (
          !confirmingCancel && !showReschedule ? (
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={() => setShowReschedule(true)} className={btnSecondary}><CalendarClock size={18} aria-hidden="true" /> Reschedule</button>
              <button type="button" onClick={() => setConfirmingCancel(true)} className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-alert-rose px-7 py-3 font-medium text-alert-rose transition hover:bg-alert-rose/10">
                <CalendarX2 size={18} aria-hidden="true" /> Cancel appointment
              </button>
            </div>
          ) : null
        ) : (
          <p className="mt-6 text-muted-ink">{appt.status === "cancelled" ? "This appointment was cancelled, so it can't be changed. You can book a new session whenever you're ready." : "This session has already taken place. Thank you — book again anytime."}</p>
        )}

        {confirmingCancel ? (
          <div className="mt-6 bg-alert-rose/10 p-5">
            <h2 className="font-display text-lg font-medium text-forest">Cancel this appointment?</h2>
            <p className="mt-1 text-sm text-muted-ink">Your slot will be released immediately. This can&rsquo;t be undone — but you can always book a new session.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" disabled={busy} onClick={cancel} className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-alert-rose px-6 font-medium text-white transition hover:opacity-90 disabled:opacity-50">
                {busy ? "Cancelling…" : "Yes, cancel it"}
              </button>
              <button type="button" onClick={() => setConfirmingCancel(false)} className={btnSecondary}>Keep my appointment</button>
            </div>
          </div>
        ) : null}

        {showReschedule ? (
          <div className="mt-6">
            <h2 className="font-display text-lg font-medium text-forest">Pick a new date &amp; time</h2>
            <div className="mt-4 max-w-xs">
              <label htmlFor="mg-date" className="mb-1.5 block font-medium text-forest">New date</label>
              <input id="mg-date" type="date" min={istToday()} value={date} onChange={(e) => setDate(e.target.value)} className="field" />
            </div>
            <div className="mt-5" aria-live="polite">
              {loadingSlots ? <p className="flex items-center gap-2 text-muted-ink"><Loader2 size={18} aria-hidden="true" className="animate-spin" /> Loading times…</p>
                : slots.length === 0 ? <p className="border border-sage/60 p-4 text-muted-ink">No times available that day. Try another date.</p>
                : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {slots.map((s) => (
                      <button key={s.startAt} type="button" disabled={busy} onClick={() => reschedule(s.startAt)}
                        className="min-h-[52px] border border-sage/70 bg-white px-3 py-2 font-medium text-forest transition hover:border-tide hover:bg-sage-light/60 disabled:opacity-50">
                        {s.label}
                      </button>
                    ))}
                  </div>
                )}
            </div>
            <button type="button" onClick={() => setShowReschedule(false)} className={`${btnSecondary} mt-5`}>Back</button>
          </div>
        ) : null}
      </div>
      <p className="mt-5 text-sm text-muted-ink">This private link is only for your appointment. Please don&rsquo;t share it — anyone with it can change your booking.</p>
    </div>
  );
}
