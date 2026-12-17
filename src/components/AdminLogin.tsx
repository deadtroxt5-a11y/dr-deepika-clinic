"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lock, Loader2, AlertCircle } from "lucide-react";
import { btnPrimary } from "./ui";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/admin/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setError(d.error || "Incorrect password"); return; }
      router.refresh();
    } catch { setError("Could not reach the server. Please try again."); }
    finally { setBusy(false); }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-md border border-sage/60 bg-white p-8">
      <Lock size={26} aria-hidden="true" className="text-deep-sage" />
      <h1 className="mt-4 font-display text-2xl font-medium text-forest">Clinic admin</h1>
      <p className="mt-1.5 text-sm text-muted-ink">For Dr Deepika Chandra only.</p>
      <label htmlFor="adm-pw" className="mb-1.5 mt-6 block font-medium text-forest">Password</label>
      <input id="adm-pw" type="password" required autoComplete="current-password" value={password}
        onChange={(e) => setPassword(e.target.value)} className="field" placeholder="••••••••" />
      {error ? <p className="mt-3 flex items-start gap-2 text-alert-rose" role="alert"><AlertCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0" /> {error}</p> : null}
      <button type="submit" disabled={busy} className={`${btnPrimary} mt-6 w-full`}>
        {busy ? <><Loader2 size={18} aria-hidden="true" className="animate-spin" /> Signing in…</> : "Sign in"}
      </button>
    </form>
  );
}
