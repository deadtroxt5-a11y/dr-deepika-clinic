import Link from "next/link";
import { ArrowRight, Check, Plus } from "lucide-react";
import type { Service } from "@/lib/content";
import { formatINR } from "@/lib/content";
import { btnPrimary, SlideLabel } from "./ui";

const modeLabel = (s: Service) =>
  s.mode === "both" ? "Online or in-person" : s.mode === "online" ? "Online" : "In-person";

/** Services as large typographic rows. Server-rendered with native
 *  <details>/<summary>; the row opens on click/tap/keyboard and the
 *  reveal is a CSS grid-rows transition (.dd-body in globals.css).
 *  The shared `name` makes the group exclusive (native accordion, no JS).
 *  On precise pointers the row also previews on hover/focus (CSS only —
 *  see .service-row:hover in globals.css). First row starts open. */
export default function ServiceList({ services }: { services: Service[] }) {
  return (
    <div className="border-b border-sage/70">
      {services.map((s, i) => (
        <details key={s.id} name="dd-services" className="service-row border-t border-sage/70" open={i === 0}>
          <summary className="dd-summary service-sum flex min-h-[64px] w-full items-baseline justify-between gap-4 py-5 text-left sm:py-6">
            <h3 className="font-display text-[clamp(1.35rem,4vw,2.25rem)] leading-tight font-medium text-forest">
              {s.name}
            </h3>
            <span className="flex shrink-0 items-baseline gap-3 sm:gap-5">
              <span className="text-sm text-muted-ink sm:text-base">
                {s.durationMin} min · <span className="font-medium text-forest">{formatINR(s.priceInr)}</span>
              </span>
              <Plus size={20} aria-hidden="true" className="dd-icon dd-icon-plus relative top-0.5 shrink-0 text-deep-sage" />
            </span>
          </summary>

          <div className="dd-body">
            <div>
              <div className="max-w-[65ch] pb-8">
                <p className="text-muted-ink">{s.description}</p>
                <ul className="mt-4 space-y-1.5">
                  {s.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-forest">
                      <Check size={18} aria-hidden="true" className="mt-1 shrink-0 text-deep-sage" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-muted-ink">
                  {modeLabel(s)} · {s.priceInr > 0 ? `${formatINR(s.priceInr)} per session` : "No payment needed"}
                </p>
                <div className="mt-6">
                  <Link href={`/book?service=${s.id}`} className={btnPrimary}>
                    <SlideLabel>Book this session <ArrowRight size={18} aria-hidden="true" /></SlideLabel>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}
