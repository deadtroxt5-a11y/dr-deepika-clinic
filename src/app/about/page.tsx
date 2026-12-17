import type { Metadata } from "next";
import { Heart, Handshake, Sprout, BadgeCheck, Languages, ShieldCheck } from "lucide-react";
import { Section, SectionHeading, Reveal, BookLink, ClinicImage, btnSecondary } from "@/components/ui";
import SessionBreakdown from "@/components/SessionBreakdown";
import { SITE } from "@/lib/content";

export const metadata: Metadata = {
  title: "About Dr Deepika Chandra",
  description: `Meet Dr Deepika Chandra — her approach to therapy, qualifications, and how she can help. Sessions in English and Hindi, online and in-person.`,
};

const VALUES = [
  { icon: Heart, title: "Warmth first", text: "You'll never be treated as a case file. Therapy begins with feeling safe enough to be honest." },
  { icon: Handshake, title: "At your pace", text: "We move together — exploring difficult things only when you feel ready, never pushed." },
  { icon: Sprout, title: "Small, real change", text: "No miracle promises. Just steady, practical shifts that compound into a life that feels lighter." },
];

export default function AboutPage() {
  return (
    <>
      <Section className="glass-surface border-b border-sage/80">
        <div className="grid items-start gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <Reveal>
              <p className="font-medium text-terracotta">About</p>
              <h1 className="mt-4 font-display text-[clamp(2.2rem,5vw,3.3rem)] leading-[1.08] font-medium text-forest">
                Meet Dr Deepika Chandra
              </h1>
              <p className="mt-5 text-muted-ink">
                I&rsquo;m a therapist, and I believe most of us are doing our best with the tools we currently have. Therapy is where we gently widen that toolbox — understanding why we react the way we do, and discovering kinder, more effective ways forward.
              </p>
              <p className="mt-4 text-muted-ink">
                My practice is built around calm, unhurried conversations: anxiety and overthinking, low mood, relationship strain, burnout, grief, and the quieter struggles that are hard to name. Parents and teenagers are especially welcome here.
              </p>
              <p className="mt-4 text-muted-ink">
                Outside the therapy room, I&rsquo;m a firm believer in small rituals — a proper cup of tea, a walk without headphones, and conversations where nobody is trying to fix anybody.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <BookLink>Book a session</BookLink>
                <BookLink href="/how-it-works" className={btnSecondary}>How it works</BookLink>
              </div>
            </Reveal>
          </div>

          <div className="space-y-6">
            <figure className="border border-sage bg-white/85 p-4">
              <ClinicImage
                src="/images/clinic-space.jpg"
                width={1152}
                height={864}
                sizes="(max-width: 1024px) 100vw, 480px"
                alt="Sunlit corner of a calm therapy room with a neutral linen armchair, wooden side table, ceramic cup, and indoor plant"
              />
              <figcaption className="mt-3 text-sm text-muted-ink">
                A quiet, private setting — in person or over secure video
              </figcaption>
            </figure>
            <SessionBreakdown />
          </div>
        </div>
      </Section>

      <Section className="bg-sand/55 backdrop-blur-sm">
        <SectionHeading eyebrow="My approach" title="How I work with you" intro="Every person is different, so no single method fits everyone. I draw on evidence-based approaches and tailor them to you." />
        <div className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
          {VALUES.map((v) => (
            <div key={v.title} className="border border-sage bg-white/80 p-6">
              <v.icon size={24} aria-hidden="true" className="text-terracotta" />
              <h3 className="mt-4 font-display text-xl font-medium text-forest">{v.title}</h3>
              <p className="mt-2 text-muted-ink">{v.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-8 md:grid-cols-2 md:gap-10">
          <div className="border-t border-sage pt-5">
            <h3 className="flex items-center gap-2.5 font-display text-xl font-medium text-forest"><BadgeCheck size={22} aria-hidden="true" className="text-terracotta" /> Qualifications &amp; registration</h3>
            <p className="mt-3 text-muted-ink">{SITE.qualification}.</p>
            <p className="mt-2 text-sm text-muted-ink">Exact degree, specialisation and council registration number will be published here once confirmed — this clinic never lists credentials it can&rsquo;t show.</p>
          </div>
          <div className="border-t border-sage pt-5">
            <h3 className="flex items-center gap-2.5 font-display text-xl font-medium text-forest"><Languages size={22} aria-hidden="true" className="text-terracotta" /> Languages &amp; formats</h3>
            <p className="mt-3 text-muted-ink">Sessions in <strong className="font-medium text-forest">English and Hindi</strong>, <strong className="font-medium text-forest">online (video) or in-person</strong> at the clinic. You can switch formats between sessions as life requires.</p>
            <p className="mt-3 flex items-start gap-2 text-muted-ink"><ShieldCheck size={18} aria-hidden="true" className="mt-1 shrink-0 text-tide" /> Everything you share stays confidential, within professional ethics and the law. This website stores no session notes — only booking details.</p>
          </div>
        </div>
      </Section>

      <Section className="bg-cream/55 backdrop-blur-sm">
        <Reveal className="max-w-3xl">
          <h2 className="font-display text-[2rem] leading-tight font-medium text-forest sm:text-[2.4rem]">Curious whether we&rsquo;d work well together?</h2>
          <p className="mt-4 text-muted-ink">The free 15-minute intro call exists for exactly that question. No commitment, no pressure — just a hello.</p>
          <div className="mt-8"><BookLink href="/book?service=intro-call">Book a free intro call</BookLink></div>
        </Reveal>
      </Section>
    </>
  );
}
