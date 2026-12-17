import Link from "next/link";
import { Phone, Mail, MapPin, Clock, LifeBuoy, MessageCircle } from "lucide-react";
import { SITE, WEEKDAYS } from "@/lib/content";
import { Container } from "./ui";

const QUICK = [
  { href: "/about", label: "About Dr Chandra" },
  { href: "/services", label: "Services & fees" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/book", label: "Book a session" },
  { href: "/resources", label: "Resources" },
  { href: "/contact", label: "Contact" },
];

export default function Footer() {
  return (
    <footer className="relative z-50 border-t border-cream/10 bg-deep-sage text-cream/90">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-xl text-cream">Dr Deepika Chandra Clinic</p>
            <p className="mt-3 max-w-[32ch] text-[0.95rem] leading-relaxed text-[#D5D1C8]">
              A calm, confidential space for therapy — online and in person, in English and Hindi.
            </p>
            <p className="mt-4 text-sm text-[#D5D1C8]/85">{SITE.qualification}</p>
          </div>

          <nav aria-label="Footer">
            <p className="font-medium text-cream">Explore</p>
            <ul className="mt-3 space-y-1">
              {QUICK.map((l) => (
                <li key={l.href}><Link href={l.href} className="inline-flex min-h-[36px] items-center rounded hover:text-white hover:underline">{l.label}</Link></li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="font-medium text-cream">Get in touch</p>
            <ul className="mt-3 space-y-2 text-[0.95rem]">
              <li><a href={SITE.phoneHref} className="inline-flex min-h-[36px] items-center gap-2 rounded hover:text-white hover:underline"><Phone size={16} aria-hidden="true" /> {SITE.phoneDisplay}</a></li>
              <li><a href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hello, I'd like to enquire about a therapy session.")}`} target="_blank" rel="noreferrer" className="inline-flex min-h-[36px] items-center gap-2 rounded hover:text-white hover:underline"><MessageCircle size={16} aria-hidden="true" /> WhatsApp us</a></li>
              <li><a href={`mailto:${SITE.email}`} className="inline-flex min-h-[36px] items-center gap-2 rounded hover:text-white hover:underline"><Mail size={16} aria-hidden="true" /> {SITE.email}</a></li>
              <li className="flex items-start gap-2 pt-1"><MapPin size={16} aria-hidden="true" className="mt-1 shrink-0" /> <span>{SITE.address}<br />{SITE.city}</span></li>
            </ul>
          </div>

          <div>
            <p className="font-medium text-cream">Clinic hours</p>
            <p className="mt-3 flex items-start gap-2 text-[0.95rem] text-cream/80">
              <Clock size={16} aria-hidden="true" className="mt-1 shrink-0" />
              <span>Mon–Fri · 10:00 am – 6:00 pm<br />Sat · 10:00 am – 2:00 pm<br />Sun · Closed<br /><span className="text-cream/60">All times IST. These match the booking calendar — see "How it works".</span></span>
            </p>
          </div>
        </div>

        <div className="mt-12 flex items-start gap-3 bg-lavender-mist p-5 text-tide sm:p-6" role="note">
          <LifeBuoy size={24} aria-hidden="true" className="mt-1 shrink-0 text-terracotta" />
          <p className="text-[0.98rem] leading-relaxed">
            <strong className="font-medium">If you are in crisis:</strong> {SITE.crisisNote} This website is for booking support — it is not a crisis service and messages here are not monitored around the clock.
          </p>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-cream/15 pt-6 text-sm text-cream/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/privacy" className="inline-flex min-h-[36px] items-center hover:text-white hover:underline">Privacy policy</Link>
            <Link href="/terms" className="inline-flex min-h-[36px] items-center hover:text-white hover:underline">Terms</Link>
            <Link href="/admin" className="inline-flex min-h-[36px] items-center hover:text-white hover:underline">Clinic login</Link>
            <span className="inline-flex min-h-[36px] items-center">{WEEKDAYS.length ? "Made with care · IST (Asia/Kolkata)" : ""}</span>
          </p>
        </div>
      </Container>
    </footer>
  );
}
