# Dr Deepika Chandra Clinic — Website

A calm, fast, mobile-first clinic website with **online booking in under a
minute**, a private patient manage-link (cancel/reschedule without an
account), and a simple admin dashboard. Built per the clinic blueprint:
Next.js 15 + TypeScript + Tailwind CSS (v4), `Fraunces` + `DM Sans`,
"quiet garden" palette (`#FAF6F0` cream, `#3F6657` deep sage, `#1F3A33`
forest ink, `#A9552F` terracotta accent).

**No Vercel-only features.** Everything that normally needs a platform
cron or edge store runs as plain Node code + GitHub Actions, so the site
deploys anywhere a standard Next.js app runs (Render, Fly, a VPS, etc.).

---

## Quick start (local demo)

```bash
npm install
npm run dev        # http://localhost:3000
```

On Windows PowerShell use `npm.cmd` instead of `npm.ps1` (execution
policy blocks the `.ps1` shims).

The app runs **fully functional with zero configuration**:

- **Database:** a local JSON store at `data/clinic.json` (auto-seeded on
  first run with the 4 services and Mon–Sat hours; git-ignored). It
  mirrors the production Postgres schema in `supabase/schema.sql` 1:1.
- **Email:** without `RESEND_API_KEY`, every "sent" email is appended to
  `data/email-log.json` and visible in the admin dashboard's email log.
- **Admin:** http://localhost:3000/admin — password from `ADMIN_PASSWORD`.
  Unset locally it falls back to the demo password `deepika-admin-demo`
  (**dev only** — in production login is disabled until `ADMIN_PASSWORD`
  is set; the demo password is never accepted there).

Try the full loop: `/book` → pick a slot → book → use the private
`/manage/<token>` link from the confirmation screen to reschedule/cancel →
sign in at `/admin` to see it all.

### Scripts

| Command                    | What it does                                 |
|----------------------------|----------------------------------------------|
| `npm run dev`              | Dev server on port 3000                      |
| `npm run build && npm start` | Production build + server                  |
| `npm run typecheck`        | `tsc --noEmit`                               |
| `npm test`                 | Vitest — slot-engine unit tests (12 tests)   |

> ⚠️ Don't run `npm run build` while `npm run dev` is running — they
> share the `.next` folder and the dev server will throw module-missing
> 500s. Stop dev first (or delete `.next` and restart dev).

## How booking stays safe

- Slots are generated server-side from admin-edited weekly hours,
  blocked dates, and service duration (`src/lib/slots.ts`), always IST
  (`Asia/Kolkata`).
- On submit, the server **re-checks** the chosen start
  (`isStartFree`) and inserts synchronously — a taken slot returns
  `409 SLOT_TAKEN` and the booking UI sends the visitor back to the
  calendar. Two people can never book the same slot.
- In production Postgres this guarantee is enforced by an **exclusion
  constraint** (`appointments_no_overlap` in `supabase/schema.sql`):
  overlapping active appointments are impossible at the DB level.
- Patients manage bookings via a private unguessable link
  (`/manage/<token>`, shown after booking and emailed) — no login, no
  password to forget.
- **Never stored:** diagnoses, session notes, payment card data. No
  online payments in v1 (fees shown, payment discussed in session).

## Pages & features

Home · About · Services & Fees · How It Works · Book (4-step) ·
Contact (honeypot + optional Turnstile) · Resources (4 articles,
static-generated with Article JSON-LD) · Privacy · Terms ·
`/admin` (appointments confirm/complete/cancel, manual booking with
patient email, weekly-hours editor, blocked dates, message inbox,
email log) · sitemap/robots/OG image/JSON-LD for local SEO.

Crisis note in the footer: Tele-MANAS **14416** / emergency **112**.
No pop-ups, no autoplay, no stock faces — the portrait is an arch
monogram placeholder until a real clinic photo is supplied.

---

## ⚠️ Before launch — placeholder checklist for Dr Chandra

Nothing below was invented; all of it lives in **`src/lib/content.ts`**
(marked with `TODO` comments). Replace before going live:

- [ ] Qualification & registration number (About page, footer, JSON-LD)
- [ ] Real phone number (`+91 99999 99999` is a placeholder) + WhatsApp number
- [ ] Real email (`hello@drdeepikachandra.in`) — and set up the mailbox
- [ ] Fees for the 4 services (currently example ₹1,500 / ₹2,000 / free intro call)
- [ ] City, clinic address (for in-person visits + Google Business listing) and maps link
- [ ] Weekly hours if different from Mon–Fri 10–18:00, Sat 10–14:00
- [ ] Real photo of Dr Chandra / the clinic (swap `ArchPortrait` in footer/about)
- [ ] Privacy & Terms pages are careful drafts — get them legally reviewed
- [ ] Testimonials are OFF by default (blueprint: use the "promise" block);
      only enable with written consent

## Environment variables

Copy `.env.example` to `.env.local`. Locally everything works unset
(except a real admin password, which you should set anyway).

| Variable | Purpose | Production |
|----------|---------|------------|
| `ADMIN_PASSWORD` | `/admin` login password | **Required — strong secret.** Unset in production ⇒ admin login disabled (fail-closed). The `deepika-admin-demo` fallback applies only in local dev. |
| `DOCTOR_EMAIL` | Where booking/message alerts go | Required |
| `ADMIN_EMAIL` | Fallback alert address | Optional |
| `RESEND_API_KEY` | Real transactional email via Resend | Required for live email |
| `RESEND_FROM` | From-name/address (`Clinic <bookings@yourdomain.in>`) | Required with Resend |
| `NEXT_PUBLIC_SITE_URL` | Absolute URL in emails/SEO | Required (https domain) |
| `CRON_SECRET` | Shared secret for the reminders endpoint | Required for GitHub Actions |
| `TURNSTILE_*` | Cloudflare Turnstile on the contact form (optional) | Optional |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Production DB (see below) | Required in production |

## Production setup

### 1. Database — Supabase (Postgres)

The local JSON store is a dev stand-in with the same shape. To go live:

1. Create a project at [supabase.com](https://supabase.com).
2. SQL Editor → run `supabase/schema.sql` (tables, seed services/hours,
   RLS locked down, and the no-overlap exclusion constraint).
3. In the app, replace `readDB`/`writeDB` in `src/lib/store.ts` with
   Supabase queries via `supabaseAdmin()` (`src/lib/supabase.ts`,
   service-role key — server-only, never exposed to the browser).
   Routes and the slot engine stay unchanged.
4. Set `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` in the host env.

### 2. Email — Resend

1. Create an account at [resend.com](https://resend.com), verify the
   clinic domain (add the SPF/DKIM/DMARC DNS records Resend gives you —
   this is what keeps confirmations out of spam).
2. Set `RESEND_API_KEY` and `RESEND_FROM` (must use the verified domain).
3. Until then, emails land in `data/email-log.json` (local) — the code
   switches automatically once the key exists. No code change.

### 3. Reminders & keep-alive — GitHub Actions

`.github/workflows/reminders.yml` POSTs hourly to
`/api/cron/reminders` with the `x-cron-secret` header; the endpoint
emails patients whose session is ~24h away (once per appointment).
Also add `keep-alive.yml`'s daily homepage ping to stop free tiers
sleeping. Repo secrets to set (Settings → Secrets and variables →
Actions): `CRON_URL`, `CRON_SECRET`, `SITE_HEALTH_URL`.

### 4. Deploy anywhere

Standard Next.js: `npm run build && npm start` (Node ≥ 18). Set the env
vars above on the host. Point the domain, enable HTTPS, then run
through the launch checklist — especially the admin password, real
phone/fees/address, and legal review of Privacy/Terms.

## Design system (visual layer)

Concept: **"light through a window"** — one soft warm light drifts across
the page and ripples where the user taps/clicks; everything else stays
still and disciplined. Light theme only.

- **Palette (CSS tokens in `src/app/globals.css`):** Mist `#E9EEEF` page
  background, Tide `#14313B` text/final CTA, sea glass `#8FB8B0` hairlines,
  marigold `#F2B84B` reserved for the moving light and primary buttons,
  plum dusk `#5B4A6B` as a rare accent. As the final booking CTA scrolls
  into view, the page background cross-fades Mist → Tide (`ScrollTint`).
- **Type:** Erode (display) + Switzer (body), self-hosted in
  `src/app/fonts/`. Switzer stands in for General Sans — Fontshare's API
  no longer serves General Sans under that slug (it returns Switzer);
  swap the woff2 files + `--font-general` if licensing allows.
- **Motion (the only embellishments):** hero headline words blur → sharp
  once (`BlurWords`), pointer-drifting light canvas with tap ripples
  (`LightField`, Lenis smooth scroll in `SmoothScroll`), journey line
  that draws on scroll (`ProcessLine`), expanding service list rows
  (`ServiceList`), and a drawn tick on booking confirmation
  (`DrawCheck`). All respect `prefers-reduced-motion` and pause when the
  tab is hidden.
- **Removed chrome:** no cards/pills/monogram/arch frame — layouts use
  hairline rules, flat panels and typographic lists. Buttons stay pill.

## Project layout

```
src/
  app/            pages + API routes (book, manage, contact, admin, cron)
  components/     BookingFlow, ManageFlow, AdminDashboard, Header/Footer…
  lib/
    content.ts    ★ every placeholder: SITE info, services, fees, FAQs, articles
    store.ts      local JSON DB (mirrors supabase/schema.sql)
    slots.ts      IST slot generation + server-side double-booking check
    email.ts      Resend-or-local-log email + message templates
    auth.ts       admin cookie (HMAC token, timing-safe compare)
    validation.ts zod schemas (booking, contact, admin edits)
    supabase.ts   production DB client (service role)
supabase/schema.sql   Postgres schema + seeds + no-overlap constraint
.github/workflows/    hourly reminders + daily keep-alive
data/             clinic.json + email-log.json (git-ignored, auto-seeded)
```
