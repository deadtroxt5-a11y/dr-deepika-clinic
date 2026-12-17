"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock3, ShieldCheck, Sparkles } from "lucide-react";
import { HELP_AREAS, SERVICES, formatINR } from "@/lib/content";
import { SlideLabel, btnPrimary } from "./ui";

const CONCERN_MAP: Record<string, { serviceId: string; sessionFocus: string; pace: string }> = {
  Anxiety: {
    serviceId: "individual-therapy",
    sessionFocus: "Mapping what triggers the worry spiral and finding steady grounding tools you can use the same week.",
    pace: "Calm, practical pacing — no sudden exposure or overwhelming exercises.",
  },
  "Low mood & depression": {
    serviceId: "individual-therapy",
    sessionFocus: "Making room for heaviness without forcing positivity, while gently rebuilding small daily anchors.",
    pace: "Unhurried conversations that respect low energy days.",
  },
  Relationships: {
    serviceId: "couples-therapy",
    sessionFocus: "Untangling recurring communication loops so both perspectives are heard fairly and clearly.",
    pace: "Structured, neutral dialogue — together or individually first.",
  },
  "Stress & burnout": {
    serviceId: "individual-therapy",
    sessionFocus: "Separating urgent demands from real priorities and learning to set boundaries without guilt.",
    pace: "Actionable relief paired with deeper pattern reflection.",
  },
  "Trauma & difficult memories": {
    serviceId: "individual-therapy",
    sessionFocus: "Building emotional safety and stability first — we only revisit difficult memories when you feel ready.",
    pace: "Client-led, trauma-informed, never rushed.",
  },
  "Teens & parents": {
    serviceId: "teen-support",
    sessionFocus: "A private, non-judgemental room for the teenager alongside supportive check-ins for parents.",
    pace: "Clear confidentiality boundaries so teens feel safe opening up.",
  },
};

export default function ConcernExplorer() {
  const [selectedTitle, setSelectedTitle] = useState(HELP_AREAS[0].title);
  const current = HELP_AREAS.find((h) => h.title === selectedTitle) ?? HELP_AREAS[0];
  const meta = CONCERN_MAP[current.title] ?? CONCERN_MAP.Anxiety;
  const service = SERVICES.find((s) => s.id === meta.serviceId) ?? SERVICES[0];

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[0.95fr_1.15fr] lg:gap-10">
      <div className="border-b border-sage" role="tablist" aria-label="Explore concerns">
        {HELP_AREAS.map((h, i) => {
          const active = h.title === current.title;
          return (
            <button
              key={h.title}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="concern-detail-panel"
              onClick={() => setSelectedTitle(h.title)}
              className={`group flex w-full items-center justify-between gap-4 border-t border-sage px-4 py-4 text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-5 sm:py-5 ${
                active ? "bg-tide text-cream pl-6 sm:pl-7" : "bg-transparent text-forest hover:bg-white/75 hover:pl-6"
              }`}
            >
              <span className="flex items-baseline gap-4">
                <span className={`text-xs font-medium tabular-nums ${active ? "text-[#D5D1C8]" : "text-muted-ink"}`}>
                  0{i + 1}
                </span>
                <span className="font-display text-[1.25rem] leading-snug font-medium sm:text-[1.45rem]">
                  {h.title}
                </span>
              </span>
              <ArrowRight
                size={18}
                aria-hidden="true"
                className={`shrink-0 transition-transform ${
                  active ? "translate-x-0.5 text-cream" : "text-muted-ink group-hover:translate-x-1"
                }`}
              />
            </button>
          );
        })}
      </div>

      <div
        id="concern-detail-panel"
        role="tabpanel"
        key={current.title}
        className="panel-reveal glass-card rounded-2xl border border-sage p-7 sm:p-10"
      >
        <p className="text-sm font-medium text-terracotta">Recommended support</p>
        <h3 className="mt-2 font-display text-[1.8rem] leading-tight font-medium text-forest sm:text-[2.2rem]">
          {current.title}
        </h3>
        <p className="mt-4 text-muted-ink">{current.text}</p>

        <div className="mt-7 grid gap-5 border-y border-sage/80 py-6 sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-forest">
              <Sparkles size={16} aria-hidden="true" className="text-terracotta" />
              In session one
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-ink">{meta.sessionFocus}</p>
          </div>
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-forest">
              <ShieldCheck size={16} aria-hidden="true" className="text-tide" />
              How we pace it
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-ink">{meta.pace}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-muted-ink">Suggested session</p>
            <p className="mt-0.5 flex items-center gap-2 font-display text-lg font-medium text-forest">
              {service.name}
              <span className="text-sm font-sans font-normal text-muted-ink">
                · <Clock3 size={14} aria-hidden="true" className="inline -mt-0.5" /> {service.durationMin} min · {formatINR(service.priceInr)}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/book?service=${service.id}`} className={btnPrimary}>
              <SlideLabel>
                Book {service.name.toLowerCase()} <ArrowRight size={17} aria-hidden="true" />
              </SlideLabel>
            </Link>
            <Link
              href="/book?service=intro-call"
              className="text-sm font-medium text-forest underline decoration-sage decoration-2 underline-offset-4 transition hover:text-terracotta"
            >
              Or free 15-min call
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
