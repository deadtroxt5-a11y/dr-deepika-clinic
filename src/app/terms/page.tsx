import type { Metadata } from "next";
import { Section, Reveal } from "@/components/ui";
import { SITE } from "@/lib/content";

export const metadata: Metadata = { title: "Terms of Use", description: "Booking terms, cancellation policy and important notices for Dr Deepika Chandra Clinic." };

function H({ children }: { children: React.ReactNode }) { return <h2 className="mt-9 font-display text-[1.45rem] font-medium text-forest">{children}</h2>; }
function P({ children }: { children: React.ReactNode }) { return <p className="mt-3 text-muted-ink">{children}</p>; }

export default function TermsPage() {
  return (
    <Section>
      <div className="max-w-3xl">
        <Reveal>
          <h1 className="font-display text-[clamp(2rem,6vw,2.4rem)] leading-tight font-medium text-forest">Terms of use</h1>
          <p className="mt-2 text-sm text-muted-ink">Last updated: December 2026 · Draft for review by Dr Chandra's legal adviser before launch</p>
          <div role="note" className="mt-6 border-l-2 border-sage bg-sand/60 p-5 text-[0.95rem] text-forest">
            <strong className="font-medium">In crisis?</strong> This website is for booking support, not emergencies. {SITE.crisisNote}
          </div>
        </Reveal>

        <Reveal>
          <H>Bookings</H>
          <P>Booking through this website reserves your chosen time. You will receive a confirmation email; please check the date, time (IST) and format carefully. Sessions for teenagers may require parent/guardian involvement — this will be discussed on the intro call.</P>

          <H>Cancellations &amp; rescheduling</H>
          <P>You may cancel or reschedule any time from the private link in your confirmation email. We request at least 24 hours' notice so the slot can be offered to someone else. Repeated late cancellations may require prepayment for future bookings. If Dr Chandra must reschedule, you will be offered alternatives promptly.</P>

          <H>Fees &amp; payment</H>
          <P>Session fees are listed on the Services page. Payment instructions are shared separately after booking; this website does not collect card details. Fees may change with notice; bookings already confirmed keep the fee shown at booking.</P>

          <H>Sessions</H>
          <P>For online sessions, please join from a private space on time, with camera/audio working. Sessions start and end at the booked times. Therapy is a collaborative process and outcomes vary — no specific result is guaranteed, and we will always be honest about what therapy can and cannot do.</P>

          <H>Website content</H>
          <P>Articles on this site are for general information and support only — they are not medical advice and do not replace professional care. If something in an article resonates strongly, bring it to a session or an intro call.</P>

          <H>Acceptable use</H>
          <P>Please don't misuse the booking or contact systems (for example, spam, fake bookings, or automated abuse). We may decline bookings that appear to be misuse, and we use spam-protection checks on forms.</P>

          <H>Limitation</H>
          <P>We work hard to keep booking information accurate and the site available, but we can't guarantee uninterrupted service. If a technical problem affects your booking, contact us directly and we'll sort it out together.</P>

          <H>Contact</H>
          <P>Questions about these terms: <a className="font-medium text-deep-sage underline underline-offset-4" href={`mailto:${SITE.email}`}>{SITE.email}</a> · {SITE.phoneDisplay} · {SITE.city}.</P>
        </Reveal>
      </div>
    </Section>
  );
}
