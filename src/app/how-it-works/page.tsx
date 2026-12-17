import type { Metadata } from "next";
import { ShieldCheck, Clock3, CalendarX2, MonitorSmartphone } from "lucide-react";
import { Section, SectionHeading, Reveal, BookLink, btnSecondary } from "@/components/ui";
import FaqAccordion from "@/components/FaqAccordion";
import ProcessLine from "@/components/ProcessLine";
import { STEPS } from "@/lib/content";

export const metadata: Metadata = {
  title: "How It Works",
  description: "How booking works, what happens in your first therapy session, confidentiality, cancellations and answers to common questions.",
};

const TIMELINE = [
  { when: "Before you arrive", text: "You'll receive a confirmation email with your date, time (IST) and format. For online sessions, joining details arrive before we meet. A short intake form may be sent too — answer honestly, skip anything you're unsure about." },
  { when: "In the room (or on screen)", text: "We settle in and talk about what brought you here. I may ask about your history, current stressors, sleep, support around you and what you'd like to change. There are no right answers — your experience is the expertise in the room." },
  { when: "By the end", text: "We summarise what matters most right now and sketch a plan: how often to meet, what we'll focus on, and anything small you might try between sessions. You leave with clarity, not homework bloat." },
  { when: "Afterwards", text: "Continue weekly, fortnightly, or book as needed. Life happens — your plan can flex. Progress in therapy is rarely a straight line, and that's expected." },
];

export default function HowItWorksPage() {
  return (
    <>
      <Section>
        <SectionHeading eyebrow="How it works" title="Booking to first session, step by step" intro="Designed so a nervous first-timer never has to guess what happens next." />
        <div className="mt-14">
          <ProcessLine steps={STEPS} />
        </div>
      </Section>

      <Section className="bg-sand/60">
        <SectionHeading eyebrow="Your first session" title="What to expect, honestly" align="left" />
        <div className="mt-10 border-b border-sage/60">
          {TIMELINE.map((t) => (
            <div key={t.when} className="grid gap-2 border-t border-sage/60 py-6 sm:grid-cols-[240px_1fr] sm:gap-8">
              <p className="font-medium text-terracotta">{t.when}</p>
              <p className="max-w-[65ch] text-muted-ink">{t.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 md:grid-cols-3 md:gap-8">
          <div className="border-t-2 border-sage/80 pt-5">
            <ShieldCheck size={26} aria-hidden="true" className="text-terracotta" />
            <h3 className="mt-3 font-display text-xl font-medium text-forest">Confidentiality</h3>
            <p className="mt-2 text-muted-ink">What you share stays in the room, within professional ethics and the law (e.g. serious risk of harm). This website stores only your booking details — never diagnoses, session notes or anything you discuss in therapy.</p>
          </div>
          <div className="border-t-2 border-sage/80 pt-5">
            <CalendarX2 size={26} aria-hidden="true" className="text-deep-sage" />
            <h3 className="mt-3 font-display text-xl font-medium text-forest">Cancellations &amp; rescheduling</h3>
            <p className="mt-2 text-muted-ink">Use the private link in your confirmation email — no phone call needed. Please give at least 24 hours' notice where you can, so the time can be offered to someone waiting. Life happens; we understand emergencies.</p>
          </div>
          <div className="border-t-2 border-sage/80 pt-5">
            <MonitorSmartphone size={26} aria-hidden="true" className="text-deep-sage" />
            <h3 className="mt-3 font-display text-xl font-medium text-forest">For online sessions</h3>
            <p className="mt-2 text-muted-ink">Pick a quiet, private space with the door closed. Test your audio/video a few minutes early. If the connection drops, we'll reconnect or switch to a phone call to finish gracefully.</p>
          </div>
        </div>
        <Reveal className="mt-10">
          <div className="flex items-start gap-3 border border-sage/60 p-6 text-forest">
            <Clock3 size={24} aria-hidden="true" className="mt-1 shrink-0 text-deep-sage" />
            <p><strong className="font-medium">Timings:</strong> All session times are shown and confirmed in Indian Standard Time (IST, Asia/Kolkata). You'll get a reminder email 24 hours before your appointment.</p>
          </div>
        </Reveal>
      </Section>

      <Section className="bg-sand/60">
        <SectionHeading eyebrow="FAQ" title="Questions, answered" />
        <Reveal className="mt-10"><FaqAccordion /></Reveal>
        <Reveal className="mt-10">
          <p className="text-muted-ink">Still wondering something? <BookLink href="/contact" className={btnSecondary}>Ask via the contact form</BookLink></p>
        </Reveal>
      </Section>
    </>
  );
}
