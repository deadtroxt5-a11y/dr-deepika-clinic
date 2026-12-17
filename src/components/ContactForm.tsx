"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Send, AlertCircle, Loader2 } from "lucide-react";
import { btnPrimary, SlideLabel } from "./ui";
import DrawCheck from "./DrawCheck";

type Status = { kind: "idle" | "sending" | "sent" | "error"; message?: string };

const inputCls = "field";

/* Cloudflare Turnstile (cookieless spam check). The challenge script is
   loaded ONLY here on /contact and ONLY when a site key is configured —
   it never appears on any other page. Without a key (local demo) the
   honeypot still protects the form. */
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

interface TurnstileApi {
  render: (el: HTMLElement, opts: { sitekey: string; callback: (t: string) => void }) => string;
  reset: (id?: string) => void;
}
declare global {
  interface Window { turnstile?: TurnstileApi }
}

export default function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileBoxRef = useRef<HTMLDivElement>(null);
  const turnstileIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;
    let cancelled = false;
    const renderWidget = () => {
      if (cancelled || !window.turnstile || !turnstileBoxRef.current) return;
      if (turnstileIdRef.current) return;
      turnstileIdRef.current = window.turnstile.render(turnstileBoxRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: (t) => setTurnstileToken(t),
      });
    };
    if (window.turnstile) {
      renderWidget();
    } else {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
      s.async = true;
      s.defer = true;
      s.onload = renderWidget;
      document.head.appendChild(s);
    }
    return () => { cancelled = true; };
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus({ kind: "sending" });
    setErrors({});
    const fd = new FormData(e.currentTarget);
    const payload = { ...Object.fromEntries(fd.entries()), turnstileToken };
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setStatus({ kind: "error", message: data.error || "Something went wrong. Please try again or WhatsApp us." });
        window.turnstile?.reset(turnstileIdRef.current);
        setTurnstileToken("");
        return;
      }
      setStatus({ kind: "sent", message: "Thank you — your message has been received. We usually reply within one working day." });
      e.currentTarget.reset();
      window.turnstile?.reset(turnstileIdRef.current);
      setTurnstileToken("");
    } catch {
      setStatus({ kind: "error", message: "Could not reach the server. Please check your connection and try again." });
    }
  }

  if (status.kind === "sent") {
    return (
      <div className="border border-sage/60 bg-white p-8" role="status">
        <DrawCheck className="text-deep-sage" />
        <h3 className="mt-4 font-display text-2xl font-medium text-forest">Message received</h3>
        <p className="mt-2 text-muted-ink">{status.message}</p>
        <p className="mt-2 text-sm text-muted-ink">This form is for general enquiries and booking questions — please don't share clinical details here.</p>
      </div>
    );
  }

  const err = (k: string) => errors[k] ? <p className="mt-1.5 text-sm text-alert-rose" role="alert">{errors[k]}</p> : null;

  return (
    <form onSubmit={onSubmit} noValidate className="border border-sage/60 bg-white p-7 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="float-wrap">
          <input id="c-name" name="name" required autoComplete="name" placeholder=" " className="float-input" aria-invalid={!!errors.name} />
          <label htmlFor="c-name" className="float-label">Your name *</label>
          {err("name")}
        </div>
        <div className="float-wrap">
          <input id="c-phone" name="phone" type="tel" autoComplete="tel" placeholder=" " className="float-input" />
          <label htmlFor="c-phone" className="float-label">Phone (optional)</label>
          {err("phone")}
        </div>
      </div>
      <div className="float-wrap mt-5">
        <input id="c-email" name="email" type="email" required autoComplete="email" placeholder=" " className="float-input" aria-invalid={!!errors.email} />
        <label htmlFor="c-email" className="float-label">Email *</label>
        {err("email")}
      </div>
      <div className="mt-5">
        <label htmlFor="c-message" className="mb-1.5 block font-medium text-forest">Your message *</label>
        <textarea id="c-message" name="message" required rows={5} placeholder="Hello, I'd like to ask about…" className={`${inputCls} min-h-[120px]`} aria-invalid={!!errors.message} />
        {err("message")}
        <p className="mt-1.5 text-sm text-muted-ink">Please keep this general — avoid clinical details. Those belong in session, where they're protected.</p>
      </div>

      {/* Honeypot — hidden from humans; bots fill it and get rejected */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="c-website">Website</label>
        <input id="c-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="turnstileToken" value={turnstileToken} readOnly />

      {/* Turnstile challenge — only rendered (and its script only loaded)
          when NEXT_PUBLIC_TURNSTILE_SITE_KEY is configured. */}
      {TURNSTILE_SITE_KEY ? (
        <div className="mt-5">
          <div ref={turnstileBoxRef} />
        </div>
      ) : null}

      {status.kind === "error" ? (
        <p className="mt-5 flex items-start gap-2 bg-alert-rose/10 px-4 py-3 text-alert-rose" role="alert">
          <AlertCircle size={19} aria-hidden="true" className="mt-0.5 shrink-0" /> {status.message}
        </p>
      ) : null}

      <button type="submit" disabled={status.kind === "sending"} className={`${btnPrimary} mt-6 w-full sm:w-auto`}>
        <SlideLabel>
          {status.kind === "sending" ? <><Loader2 size={19} aria-hidden="true" className="animate-spin" /> Sending…</> : <><Send size={18} aria-hidden="true" /> Send message</>}
        </SlideLabel>
      </button>
    </form>
  );
}
