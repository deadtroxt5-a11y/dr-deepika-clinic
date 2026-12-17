-- Dr Deepika Chandra Clinic — Supabase (Postgres) schema
-- Run this in: Supabase dashboard -> SQL Editor -> New query -> Run.
--
-- This mirrors the local JSON store (src/lib/store.ts) 1:1 so swapping
-- readDB/writeDB for Supabase calls is a drop-in change (see README).
-- All access goes through the Next.js server with the service-role key;
-- RLS is enabled with NO public policies, so the anon key can never read
-- patient data directly.

create extension if not exists pgcrypto;

-- ── Session types & fees (editable by the clinic later) ──────────────
create table if not exists public.services (
  id            text primary key,
  name          text not null,
  description   text not null default '',
  features      jsonb not null default '[]'::jsonb,
  duration_min  int  not null check (duration_min > 0),
  price_inr     int  not null default 0 check (price_inr >= 0),
  mode          text not null check (mode in ('online', 'in_person', 'both')),
  created_at    timestamptz not null default now()
);

-- ── Weekly clinic hours (0 = Sunday … 6 = Saturday, IST) ─────────────
create table if not exists public.availability_rules (
  weekday        int primary key check (weekday between 0 and 6),
  start_time     text not null,        -- "HH:mm" IST
  end_time       text not null,        -- "HH:mm" IST
  slot_length_min int not null default 50,
  enabled        boolean not null default true
);

-- ── Leave / holidays ──────────────────────────────────────────────────
create table if not exists public.blocked_dates (
  date   date primary key,
  reason text not null default ''
);

-- ── Appointments ──────────────────────────────────────────────────────
create table if not exists public.appointments (
  id            uuid primary key default gen_random_uuid(),
  service_id    text not null references public.services (id),
  service_name  text not null,
  duration_min  int  not null,
  start_at      timestamptz not null,
  end_at        timestamptz not null check (end_at > start_at),
  name          text not null,
  email         text not null,
  phone         text not null,
  note          text not null default '',
  mode          text not null check (mode in ('online', 'in_person')),
  status        text not null default 'confirmed'
                  check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  manage_token  text not null unique,
  source        text not null default 'online' check (source in ('online', 'manual')),
  reminded_at   timestamptz,
  created_at    timestamptz not null default now()
);

create index if not exists appointments_start_idx on public.appointments (start_at);

-- Double-booking guard at the database level: two ACTIVE appointments
-- can never overlap. An exclusion constraint (not a plain unique index)
-- is what forbids overlapping tstzrange values with &&.
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'appointments_no_overlap'
  ) then
    alter table public.appointments
      add constraint appointments_no_overlap
      exclude using gist (tstzrange (start_at, end_at) with &&)
      where (status in ('pending', 'confirmed'));
  end if;
end $$;

-- ── Contact-form messages ─────────────────────────────────────────────
create table if not exists public.messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  phone      text not null default '',
  message    text not null,
  handled    boolean not null default false,
  created_at timestamptz not null default now()
);

-- ── Lock everything down: server-only access via service role ─────────
alter table public.services           enable row level security;
alter table public.availability_rules enable row level security;
alter table public.blocked_dates      enable row level security;
alter table public.appointments       enable row level security;
alter table public.messages           enable row level security;
-- Intentionally NO policies for anon/authenticated roles.

-- ── Seed data (matches src/lib/content.ts + store defaults) ───────────
insert into public.services (id, name, description, features, duration_min, price_inr, mode) values
  ('individual-therapy', 'Individual therapy', 'One-to-one sessions for anxiety, stress, low mood, relationships and self-esteem.', '["50-minute session", "Online or in-person", "English / Hindi"]', 50, 1500, 'both'),
  ('intro-call', 'Free intro call', 'A short, no-pressure call to see if we''re the right fit before you commit to anything.', '["15 minutes", "Online", "No obligation"]', 15, 0, 'online'),
  ('couples-therapy', 'Couples therapy', 'Sessions for partners to be heard, understand each other and rebuild trust.', '["60-minute session", "Online or in-person"]', 60, 2000, 'both'),
  ('teen-support', 'Teen support (13–19)', 'Gentle, parent-aware support for teenagers dealing with stress, studies or mood.', '["50-minute session", "Parent looped in where relevant"]', 50, 1500, 'both')
on conflict (id) do nothing;

insert into public.availability_rules (weekday, start_time, end_time, slot_length_min, enabled) values
  (0, '10:00', '14:00', 50, false),
  (1, '10:00', '18:00', 50, true),
  (2, '10:00', '18:00', 50, true),
  (3, '10:00', '18:00', 50, true),
  (4, '10:00', '18:00', 50, true),
  (5, '10:00', '18:00', 50, true),
  (6, '10:00', '14:00', 50, true)
on conflict (weekday) do nothing;
