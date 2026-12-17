import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, PhoneCall, Check, Quote, ShieldCheck, Globe2, Clock3, Sparkles } from "lucide-react";
import { Container, Section, SectionHeading, Reveal, BookLink, HeadlineReveal, AdaLink, btnCream } from "@/components/ui";
import FaqAccordion from "@/components/FaqAccordion";
import ConcernTicker from "@/components/ConcernTicker";
import ConcernExplorer from "@/components/ConcernExplorer";
import HeroNextSlot from "@/components/HeroNextSlot";
import ProcessLine from "@/components/ProcessLine";
import ServiceShowcase from "@/components/ServiceShowcase";
import SessionBreakdown from "@/components/SessionBreakdown";
import TypewriterPhrase from "@/components/TypewriterPhrase";
import { SERVICES, STEPS, PROMISE, SITE } from "@/lib/content";

export const metadata: Metadata = {
  title: "Dr Deepika Chandra Clinic — Therapy & Counselling",
  description: SITE.description,
};

const PRACTICE_PILLARS = [
  { icon: Globe2, index: "01", label: "English · Hindi", text: "Speak naturally in the language you feel most at home in." },
  { icon: Sparkles, index: "02", label: "Online & in-person", text: "Private video sessions from anywhere, or face-to-face at the clinic." },
  { icon: ShieldCheck, index: "03", label: "Fully confidential", text: "Session notes and clinical records are never stored on this website." },
  { icon: Clock3, index: "04", label: "Book in under a minute", text: "Real-time IST slots, instant email confirmation, one-click reschedule." },
];

const HERO_PILLARS = [
  { title: "Individual therapy", meta: "50 min · ₹1,500" },
  { title: "Couples & relationships", meta: "60 min · ₹2,000" },
  { title: "Teens & parents", meta: "50 min · ₹1,500" },
];

export default function HomePage() {
  return (
    <>
      {/* ── Hero over ambient video backdrop ─────────────── */}
      <section className="relative z-10">
        <Container className="py-12 sm:py-20 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1.18fr_0.82fr] lg:gap-12">
            <div>
              <p className="text-[0.95rem] font-medium text-terracotta">
                Therapy &amp; counselling · {SITE.city}
              </p>
              <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.5rem,8vw,4.75rem)] leading-[1.03] font-medium tracking-[-0.01em] text-forest">
                <HeadlineReveal lines={["A calm space", "to be heard"]} />
              </h1>
              <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-forest/90 sm:text-xl">
                Life can feel heavy and hard to explain. Here, you don&rsquo;t need the right words — bring what&rsquo;s on your mind, and we&rsquo;ll make sense of it together, gently and without judgement.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <BookLink>Book a session <ArrowRight size={18} aria-hidden="true" /></BookLink>
                <AdaLink href="/book?service=intro-call" label="Free 15-minute intro call" />
              </div>
            </div>

            <HeroNextSlot />
          </div>

          {/* Bottom 3 staggered session focus strip (Aventura hero bottom-texts rhythm) */}
          <div className="mt-12 grid gap-3 border-t border-forest/15 pt-6 sm:grid-cols-3 sm:gap-6">
            {HERO_PILLARS.map((item, i) => (
              <div key={item.title} className="slot-enter flex items-baseline justify-between gap-4 border-l border-terracotta/50 pl-4" style={{ "--slot-i": i } as React.CSSProperties}>
                <span className="font-display text-base font-medium text-forest">{item.title}</span>
                <span className="text-xs text-muted-ink tabular-nums">{item.meta}</span>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Concern ticker (C3) ──────────────────────────── */}
      <ConcernTicker />

      {/* ── Scroll-scrubbed "Our Goal" + Sanctuary Bento ──── */}
      <Section className="glass-surface sheet-wrap relative z-10 border-b border-sage/70">
        <div className="mb-14 grid items-end gap-8 border-b border-sage/80 pb-12 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="text-[0.95rem] font-medium text-terracotta">Our goal</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {["English · Hindi", "Online", "In-person", "IST"].map((tag) => (
                <span key={tag} className="rounded-full border border-sage bg-white/80 px-3.5 py-1 text-xs font-medium text-forest">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <p className="goal-scrub font-display text-[clamp(1.6rem,3.6vw,2.55rem)] leading-[1.18] font-medium text-forest">
            To offer warm, grounded therapy paced around real life — whether you arrive anxious, worn out, or simply unsure where to begin.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRACTICE_PILLARS.map((p) => (
            <div
              key={p.label}
              className="scroll-lift flex flex-col justify-between rounded-2xl border border-sage bg-white/65 p-6 backdrop-blur-md transition-all duration-300 ease-[var(--ease-out-quint)] hover:-translate-y-1 hover:bg-white/90 hover:shadow-[var(--shadow-soft)]"
            >
              <div className="flex items-center justify-between gap-2">
                <p.icon size={20} aria-hidden="true" className="text-terracotta" />
                <span className="text-xs font-medium text-muted-ink tabular-nums">{p.index}</span>
              </div>
              <div className="mt-6">
                <h2 className="font-display text-xl font-medium text-forest">{p.label}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-ink">{p.text}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Interactive Care Explorer ────────────────────── */}
      <Section id="how-i-can-help" className="relative z-10 bg-cream/65 backdrop-blur-md">
        <SectionHeading
          eyebrow="What brings you here?"
          title="Whatever you're carrying, explore where we can start"
          intro="Select a concern below to see how a first session works and which format fits best."
        />
        <div className="mt-10">
          <ConcernExplorer />
        </div>
      </Section>

      {/* ── Meet Dr Chandra + Typewriter + Session Timeline ─ */}
      <Section className="relative z-10 border-y border-sage/70 bg-sand/70 backdrop-blur-md">
        <div className="grid items-start gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="scroll-lift">
            <Reveal>
              <p className="text-[0.95rem] font-medium text-terracotta">Meet Dr Deepika Chandra</p>
              <h2 className="mt-3 font-display text-[clamp(1.85rem,4.5vw,2.75rem)] leading-[1.12] font-medium text-forest">
                A space built for <TypewriterPhrase />
              </h2>
              <p className="mt-5 max-w-[60ch] text-muted-ink">
                I believe therapy works best when you feel genuinely heard — not analysed, not rushed. My approach is warm and grounded: we go at a pace that feels safe, notice patterns together, and build small, real changes you can feel in daily life.
              </p>
              <ul className="mt-6 space-y-2.5">
                {[
                  "A judgement-free, confidential space",
                  "Online or in-person, in English or Hindi",
                  "Honest about fees, availability and what therapy can (and can't) do",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2.5 text-forest">
                    <Check size={18} aria-hidden="true" className="relative top-1 shrink-0 text-terracotta" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 border-t border-sage pt-4 text-sm text-muted-ink">
                {SITE.qualification}
              </p>
              <div className="mt-5">
                <AdaLink href="/about" label="Read more about my approach" />
              </div>
            </Reveal>
          </div>

          <div className="scroll-lift">
            <SessionBreakdown />
          </div>
        </div>
      </Section>

      {/* ── What to expect ───────────────────────────────── */}
      <Section className="relative z-20">
        <div className="grid items-start gap-12 md:grid-cols-[0.92fr_1.18fr]">
          <div className="rounded-2xl border border-sage bg-[#FBF9F5] p-7 shadow-[0_14px_34px_-18px_rgba(27,46,40,0.14)]">
            <SectionHeading
              eyebrow="What to expect"
              title="Three small steps to your first session"
              intro="Booked in under a minute, from your phone. Here is how it unfolds."
            />
            <Reveal className="mt-8">
              <BookLink>Book a session <ArrowRight size={18} aria-hidden="true" /></BookLink>
            </Reveal>
          </div>
          <ProcessLine steps={STEPS} />
        </div>
      </Section>

      {/* ── Interactive Service Showcase (Clip-path wipe + zoom) ─ */}
      <Section className="glass-surface sheet-wrap relative z-30 border-t border-sage/70">
        <SectionHeading
          eyebrow="Sessions & fees"
          title="Clear formats, honest pricing"
          intro="No hidden charges. The intro call is free, and you can switch between online and in-person whenever life demands it."
        />
        <div className="mt-12">
          <ServiceShowcase services={SERVICES} />
        </div>
      </Section>

      {/* ── Promise & FAQ ────────────────────────────────── */}
      <Section className="relative z-30 border-t border-sage/70 bg-cream/70 backdrop-blur-md">
        <div className="grid items-start gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="scroll-lift border-l-2 border-terracotta pl-6 sm:pl-8">
            <Quote size={26} aria-hidden="true" className="text-terracotta" />
            <blockquote className="mt-4 font-display text-[1.45rem] leading-snug font-medium text-forest sm:text-[1.75rem]">
              &ldquo;{PROMISE}&rdquo;
            </blockquote>
            <p className="mt-5 font-medium text-terracotta">— Dr Deepika Chandra</p>
          </div>

          <div>
            <SectionHeading eyebrow="Questions" title="Things people often ask" />
            <div className="mt-8"><FaqAccordion /></div>
          </div>
        </div>
      </Section>

      {/* ── Wrap-Up Sanctuary (Drifting SVG Halo + Rising Circular Horizon) ─ */}
      <section data-final-cta data-dark className="glass-dark sheet-wrap relative z-40 overflow-hidden border-t border-cream/15">
        {/* Drifting blurred halo (Aventura pre-footer signature) */}
        <svg aria-hidden="true" viewBox="0 0 600 400" className="halo-drift pointer-events-none absolute -top-24 -left-24 h-[420px] w-[620px] opacity-30">
          <defs>
            <filter id="wrap-halo-blur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="52" />
            </filter>
          </defs>
          <path
            d="M80 220 C160 80, 380 90, 480 210 C540 280, 320 340, 140 290 Z"
            fill="#C49A5B"
            filter="url(#wrap-halo-blur)"
          />
        </svg>

        {/* Rising circular horizon arc (Aventura footer horizon signature) */}
        <div
          aria-hidden="true"
          className="horizon-circle pointer-events-none absolute top-[62%] left-1/2 h-[72rem] w-[72rem] rounded-full border border-cream/10 bg-gradient-to-b from-white/[0.06] to-transparent"
        />

        <Container className="relative z-10 py-16 sm:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <Reveal>
              <p className="text-sm font-medium text-[#D5D1C8]">Ready when you are</p>
              <h2 className="mt-3 max-w-2xl font-display text-[clamp(1.95rem,4.5vw,2.9rem)] leading-[1.08] font-medium text-cream">
                You don&rsquo;t have to figure this out alone.
              </h2>
              <p className="mt-4 max-w-xl text-[#D5D1C8]">
                Take the first, small step. Book a session — or a free 15-minute intro call if you&rsquo;d rather just say hello first.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <BookLink className={btnCream}>Book a session <ArrowRight size={18} aria-hidden="true" /></BookLink>
                <a
                  href={SITE.phoneHref}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-cream/40 px-7 py-3 font-medium text-cream transition hover:bg-white/10"
                >
                  <PhoneCall size={18} aria-hidden="true" /> Call {SITE.phoneDisplay}
                </a>
              </div>
            </Reveal>

            <div className="scroll-lift rounded-2xl border border-cream/20 bg-white/5 p-6 backdrop-blur-md sm:p-8">
              <p className="font-display text-xl font-medium text-cream">At a glance before you book</p>
              <dl className="mt-5 space-y-3.5 border-t border-cream/15 pt-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#D5D1C8]">Languages</dt>
                  <dd className="font-medium text-cream">English · Hindi</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#D5D1C8]">Formats</dt>
                  <dd className="font-medium text-cream">Online &amp; in-person</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#D5D1C8]">Hours (IST)</dt>
                  <dd className="font-medium text-cream">Mon–Fri 10–6 · Sat 10–2</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#D5D1C8]">Privacy</dt>
                  <dd className="font-medium text-cream">Zero clinical notes stored</dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-cream/15 pt-4 text-sm">
                <Link href="/how-it-works" className="font-medium text-cream underline decoration-cream/40 underline-offset-4 hover:text-white">
                  How first session works
                </Link>
                <Link href="/contact" className="font-medium text-cream underline decoration-cream/40 underline-offset-4 hover:text-white">
                  Contact clinic
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
