import type { Metadata } from "next";
import Link from "next/link";
import { Video, Building2 } from "lucide-react";
import { Section, SectionHeading, Reveal, BookLink, Container, ClinicImage, btnCream } from "@/components/ui";
import ServiceList from "@/components/ServiceList";
import { SERVICES, formatINR } from "@/lib/content";

export const metadata: Metadata = {
  title: "Services & Fees",
  description: "Therapy services and fees: individual therapy, couples therapy, teen support and a free intro call. Online and in-person sessions in English and Hindi.",
};

const modeText = (mode: string) =>
  mode === "both" ? "Online or in-person" : mode === "online" ? "Online" : "In-person";

export default function ServicesPage() {
  return (
    <>
      <Section>
        <SectionHeading eyebrow="Services & fees" title="Support for the season you're in" intro="Every session length and fee is listed upfront — no surprises, no packages you must commit to. Fees are confirmed when you book." />
        <div className="mt-12">
          <ServiceList services={SERVICES} />
        </div>

        {/* Fees at a glance — plain rows, no cards */}
        <div className="mt-14 border-b border-sage/60">
          <div aria-hidden="true" className="hidden grid-cols-[2fr_1fr_1fr_1.4fr] gap-4 pb-3 text-sm text-muted-ink sm:grid">
            <span>Session</span><span>Duration</span><span>Fee</span><span>Format</span>
          </div>
          {SERVICES.map((s) => (
            <div key={s.id} className="grid grid-cols-3 gap-4 border-t border-sage/60 py-4 sm:grid-cols-[2fr_1fr_1fr_1.4fr]">
              <span className="font-medium text-forest">{s.name}</span>
              <span className="text-muted-ink">{s.durationMin} min</span>
              <span className="font-medium text-forest">{formatINR(s.priceInr)}{s.priceInr > 0 ? <span className="font-normal text-muted-ink"> / session</span> : null}</span>
              <span className="hidden text-muted-ink sm:block">{modeText(s.mode)}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section className="bg-sand/60">
        <SectionHeading eyebrow="Formats" title="Online or in-person — both work" intro="Research finds online therapy is as effective as in-person for most concerns. The right choice is the one that fits your privacy and routine." />
        <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-12">
          <div className="border-t-2 border-sage/80 pt-5">
            <Video size={26} aria-hidden="true" className="text-deep-sage" />
            <h3 className="mt-3 font-display text-xl font-medium text-forest">Online sessions</h3>
            <ul className="mt-3 space-y-2 text-muted-ink">
              <li>· From anywhere in India, over secure video</li>
              <li>· Ideal for busy schedules and limited travel time</li>
              <li>· All you need: a private room, headphones, stable internet</li>
              <li>· Meeting link sent before your session</li>
            </ul>
          </div>
          <div className="border-t-2 border-sage/80 pt-5">
            <Building2 size={26} aria-hidden="true" className="text-deep-sage" />
            <h3 className="mt-3 font-display text-xl font-medium text-forest">In-person sessions</h3>
            <ul className="mt-3 space-y-2 text-muted-ink">
              <li>· At the clinic, in a calm, private room</li>
              <li>· Good if you prefer face-to-face conversation</li>
              <li>· Easier to keep therapy fully separate from home life</li>
              <li>· Address &amp; directions on the <Link href="/contact" className="font-medium text-deep-sage underline underline-offset-4 hover:text-terracotta">Contact page</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 max-w-xl">
          <ClinicImage
            src="/images/clinic-space.jpg"
            width={1152}
            height={864}
            sizes="(max-width: 768px) 100vw, 576px"
            alt="Sunlit corner of a calm therapy room with a neutral linen armchair, wooden side table, ceramic cup, and indoor plant"
          />
        </div>
        <Reveal className="mt-12 max-w-3xl">
          <div className="border-l-2 border-sage pl-5 sm:pl-6" role="note">
            <h3 className="font-display text-xl font-medium text-forest">A note on fees</h3>
            <p className="mt-2 text-muted-ink">Fees above are for a standard session. If cost is a concern, please say so — mention it on the free intro call and we will talk honestly about options. Payment details are shared after booking; this website never asks for card details.</p>
          </div>
        </Reveal>
      </Section>

      <section data-final-cta data-dark className="bg-deep-sage">
        <Container className="py-14 sm:py-16">
          <Reveal>
            <h2 className="font-display text-[clamp(1.6rem,4vw,1.9rem)] font-medium text-cream">Not sure which session fits?</h2>
            <p className="mt-3 max-w-xl text-cream/85">Start with the free intro call — fifteen minutes to talk it through together.</p>
            <div className="mt-7"><BookLink className={btnCream} href="/book?service=intro-call">Book a free intro call</BookLink></div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
