import type { Metadata } from "next";
import { Suspense } from "react";
import { ShieldCheck, CalendarX2, MailCheck } from "lucide-react";
import { Section, Reveal, HeadlineReveal } from "@/components/ui";
import BookingFlow from "@/components/BookingFlow";

export const metadata: Metadata = {
  title: "Book a Session",
  description: "Book a therapy session with Dr Deepika Chandra in under a minute — choose online or in-person, pick a time (IST), and get instant email confirmation.",
};

const NOTES = [
  { icon: MailCheck, title: "Instant confirmation", text: "Your email confirms the booking and holds your private cancel/reschedule link." },
  { icon: ShieldCheck, title: "Private by design", text: "Only booking details are stored here — never session notes or diagnoses." },
  { icon: CalendarX2, title: "Easy to change", text: "Move or cancel from your confirmation email, ideally with 24 hours' notice." },
];

function BookingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading booking form" className="grid gap-8 lg:grid-cols-[1.35fr_0.85fr]">
      <div className="border border-sage bg-white/85 p-7 sm:p-8">
        <div className="skeleton h-6 w-48" />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="skeleton h-24" />
          <div className="skeleton h-24" />
        </div>
        <div className="skeleton mt-8 h-12 w-44 rounded-full" />
      </div>
      <div className="border border-sage bg-white/85 p-7">
        <div className="skeleton h-5 w-36" />
        <div className="skeleton mt-4 h-20" />
      </div>
    </div>
  );
}

export default function BookPage() {
  return (
    <Section className="glass-surface">
      <div className="max-w-3xl">
        <Reveal>
          <p className="font-medium text-terracotta">Book a session</p>
          <h1 className="mt-4 font-display text-[clamp(2.1rem,5.5vw,3.3rem)] leading-[1.08] font-medium text-forest">
            <HeadlineReveal lines={["Book in under a minute"]} />
          </h1>
          <p className="mt-4 max-w-[60ch] text-muted-ink">
            Choose a session, pick a time that suits you, add your details. All times are IST. Taken slots disappear instantly — no double booking.
          </p>
        </Reveal>
      </div>

      <div className="mt-10">
        <Suspense fallback={<BookingSkeleton />}>
          <BookingFlow />
        </Suspense>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-3">
        {NOTES.map((n) => (
          <div key={n.title} className="border border-sage bg-white/80 p-6">
            <n.icon size={22} aria-hidden="true" className="text-terracotta" />
            <h2 className="mt-3 font-medium text-forest">{n.title}</h2>
            <p className="mt-1 text-sm text-muted-ink">{n.text}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
