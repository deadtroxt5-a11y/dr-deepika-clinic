import type { Metadata } from "next";
import { Section, Reveal } from "@/components/ui";
import { SITE } from "@/lib/content";

export const metadata: Metadata = { title: "Privacy Policy", description: "How Dr Deepika Chandra Clinic collects, uses and protects your information — in plain language." };

function H({ children }: { children: React.ReactNode }) { return <h2 className="mt-9 font-display text-[1.45rem] font-medium text-forest">{children}</h2>; }
function P({ children }: { children: React.ReactNode }) { return <p className="mt-3 text-muted-ink">{children}</p>; }

export default function PrivacyPage() {
  return (
    <Section>
      <div className="max-w-3xl">
        <Reveal>
          <h1 className="font-display text-[clamp(2rem,6vw,2.4rem)] leading-tight font-medium text-forest">Privacy policy</h1>
          <p className="mt-2 text-sm text-muted-ink">Last updated: December 2026 · Draft for review by Dr Chandra's legal adviser before launch</p>
          <div role="note" className="mt-6 border-l-2 border-sage bg-sand/60 p-5 text-[0.95rem] text-forest">
            <strong className="font-medium">The short version:</strong> this website collects only what it needs to book your appointment and answer your message. It never stores session notes, diagnoses or payment card details. You can ask us to delete your details at any time.
          </div>
        </Reveal>

        <Reveal>
          <H>What we collect</H>
          <P>When you book a session: your name, email address, phone number, your preferred session type and time, and any short note you choose to add. When you use the contact form: your name, email, optional phone number and your message. With your consent (the checkbox on the booking form), we use these details to arrange and remind you about your appointment.</P>

          <H>What we never collect here</H>
          <P>Sessions notes, diagnoses, treatment plans and clinical records are <strong className="font-medium text-forest">never</strong> stored on this website. Payment card data is never collected here either — if you pay for a session, payment happens through a separate, secure payment provider. Clinical records, where required, are kept in a proper practice-management system with its own safeguards.</P>

          <H>How we use your information</H>
          <P>To confirm, manage and remind you about appointments; to send cancellations and rescheduling links; to reply to your enquiries; and to run the clinic's schedule (visible only to Dr Chandra). We do not sell your information or share it for marketing.</P>

          <H>Who can see it</H>
          <P>Only Dr Chandra and authorised clinic systems (our database and email provider, acting on our instructions). Email to you is sent via our email provider. Patient details are protected by access controls and login — they are not publicly visible anywhere on this website.</P>

          <H>Cookies &amp; analytics</H>
          <P>This site uses only what's essential: a secure cookie keeps the clinic admin signed in. We use privacy-friendly analytics (no advertising trackers, no cross-site profiling), so no cookie banner is needed. If we add analytics later, this section will describe it.</P>

          <H>How long we keep it</H>
          <P>Booking details are kept while needed to manage your appointments and clinic records, then deleted or anonymised. Contact-form messages are kept until handled and no longer needed. You may request earlier deletion (below).</P>

          <H>Your rights</H>
          <P>Under India's Digital Personal Data Protection Act, 2023, you may ask us to access, correct or erase your personal data, and to withdraw consent for booking communications. Email <a className="font-medium text-deep-sage underline underline-offset-4" href={`mailto:${SITE.email}`}>{SITE.email}</a> or call {SITE.phoneDisplay}. We'll respond within a reasonable time.</P>

          <H>Security</H>
          <P>We use encrypted connections (HTTPS), access-controlled databases, server-side validation of every form, and secrets stored only in environment variables — never in browser code. No system is perfectly secure; if we ever become aware of a breach affecting your data, we will act promptly and inform you as required by law.</P>

          <H>Changes to this policy</H>
          <P>If we change how personal data is handled, we'll update this page and the date above. Significant changes will be drawn to your attention where appropriate.</P>
        </Reveal>
      </div>
    </Section>
  );
}
