import type { Metadata } from "next";
import { Phone, MessageCircle, Mail, MapPin, Clock, ExternalLink } from "lucide-react";
import { Section, SectionHeading, Reveal } from "@/components/ui";
import ContactForm from "@/components/ContactForm";
import { SITE } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact Dr Deepika Chandra Clinic — phone, WhatsApp, email, clinic hours and location. Book a therapy session online or in person.`,
};

const CHANNELS = [
  { icon: Phone, label: "Call us", value: SITE.phoneDisplay, href: SITE.phoneHref, hint: "During clinic hours" },
  { icon: MessageCircle, label: "WhatsApp", value: "Chat with us", href: `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hello, I'd like to enquire about a therapy session.")}`, hint: "Replies within clinic hours" },
  { icon: Mail, label: "Email", value: SITE.email, href: `mailto:${SITE.email}`, hint: "For general enquiries" },
];

export default function ContactPage() {
  return (
    <Section>
      <SectionHeading eyebrow="Contact" title="We'd love to hear from you" intro="Questions about booking, fees, or whether therapy could help? Reach out however feels easiest. Messages are answered during clinic hours — this is not a crisis service." />

      <div className="mt-12 grid gap-8 sm:grid-cols-3 sm:gap-6">
        {CHANNELS.map((c) => (
          <a key={c.label} href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel={c.href.startsWith("http") ? "noreferrer" : undefined}
            className="group block border-t-2 border-sage/80 pt-5">
            <c.icon size={26} aria-hidden="true" className="text-deep-sage" />
            <p className="mt-3 text-muted-ink">{c.label}</p>
            <p className="font-display text-lg font-medium break-all text-forest group-hover:underline group-hover:decoration-sage group-hover:underline-offset-4">{c.value}</p>
            <p className="mt-1 text-sm text-muted-ink">{c.hint}</p>
          </a>
        ))}
      </div>

      <div className="mt-14 grid items-start gap-12 lg:grid-cols-[1.25fr_1fr]">
        <Reveal><ContactForm /></Reveal>
        <div className="space-y-10">
          <div className="border-t-2 border-sage/80 pt-5">
            <h2 className="flex items-center gap-2.5 font-display text-xl font-medium text-forest"><MapPin size={21} aria-hidden="true" className="text-deep-sage" /> Visit the clinic</h2>
            <p className="mt-2 text-muted-ink">{SITE.address}<br />{SITE.city}</p>
            <a href={SITE.mapsUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] border-tide px-6 font-medium text-tide transition hover:bg-sage-light/60">
              Open in Google Maps <ExternalLink size={17} aria-hidden="true" />
            </a>
            <div aria-hidden="true" className="mt-5 flex h-36 items-center justify-center bg-sand">
              <span className="flex flex-col items-center gap-1 text-muted-ink"><MapPin size={30} /><span className="px-4 text-center text-sm">Map appears here once the clinic address is published</span></span>
            </div>
          </div>
          <div className="border-t-2 border-sage/80 pt-5">
            <h2 className="flex items-center gap-2.5 font-display text-xl font-medium text-forest"><Clock size={21} aria-hidden="true" className="text-deep-sage" /> Clinic hours (IST)</h2>
            <ul className="mt-3 space-y-1.5 text-muted-ink">
              <li className="flex justify-between gap-4"><span>Monday – Friday</span><span className="font-medium text-forest">10:00 am – 6:00 pm</span></li>
              <li className="flex justify-between gap-4"><span>Saturday</span><span className="font-medium text-forest">10:00 am – 2:00 pm</span></li>
              <li className="flex justify-between gap-4"><span>Sunday</span><span className="font-medium text-forest">Closed</span></li>
            </ul>
            <p className="mt-3 text-sm text-muted-ink">Live availability is always on the <a href="/book" className="font-medium text-deep-sage underline underline-offset-4 hover:text-terracotta">booking page</a> — hours may vary on holidays.</p>
          </div>
          <div className="bg-lavender-mist p-6" role="note">
            <p className="text-tide"><strong className="font-medium">In crisis?</strong> {SITE.crisisNote}</p>
          </div>
        </div>
      </div>
    </Section>
  );
}
