"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQS } from "@/lib/content";

export default function FaqAccordion({ items = FAQS }: { items?: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="max-w-3xl border-b border-sage/80">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className="border-t border-sage/80">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${i}`}
              id={`faq-button-${i}`}
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 py-5 text-left font-display text-lg font-medium text-forest transition-colors hover:text-terracotta sm:text-xl"
            >
              <span>{item.q}</span>
              <ChevronDown
                aria-hidden="true"
                className={`dd-icon shrink-0 text-deep-sage ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            <div
              id={`faq-panel-${i}`}
              role="region"
              aria-labelledby={`faq-button-${i}`}
              aria-hidden={!isOpen}
              data-open={isOpen}
              className="faq-body"
            >
              <div>
                <p className="max-w-[65ch] pb-6 text-muted-ink">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
