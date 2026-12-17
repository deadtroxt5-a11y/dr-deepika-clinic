import { MessageCircle } from "lucide-react";
import { SITE } from "@/lib/content";

/** Floating WhatsApp button (56px) — a plain fixed-position link, no JS.
 *  Hidden on /book by WhatsAppFloatGate (pathname check in layout). */
export default function WhatsAppFloat() {
  return (
    <a
      href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hello Dr Deepika Chandra Clinic, I'd like to enquire about booking a session.")}`}
      target="_blank" rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed right-5 bottom-5 z-[55] flex h-14 w-14 items-center justify-center rounded-full bg-deep-sage text-cream shadow-[0_12px_28px_-10px_rgba(27,46,40,0.45)] transition hover:bg-[#13221D]"
    >
      <MessageCircle size={26} aria-hidden="true" />
    </a>
  );
}
