import type { Metadata } from "next";
import { Section, Reveal } from "@/components/ui";
import ManageFlow from "@/components/ManageFlow";

export const preferredRegion = "bom1";

export const metadata: Metadata = {
  title: "Manage Your Appointment",
  description: "View, reschedule or cancel your appointment with Dr Deepika Chandra Clinic using your private email link.",
  robots: { index: false, follow: false },
};

export default async function ManagePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <Section>
      <Reveal><ManageFlow token={token} /></Reveal>
    </Section>
  );
}
