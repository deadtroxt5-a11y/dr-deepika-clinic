"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import type { Service } from "@/lib/content";
import { formatINR } from "@/lib/content";
import { AdaLink, BookLink, ClinicImage } from "./ui";

const modeLabel = (s: Service) =>
  s.mode === "both" ? "Online or in-person" : s.mode === "online" ? "Online only" : "In-person only";

export default function ServiceShowcase({ services }: { services: Service[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % services.length);
    }, 5500);
    return () => clearInterval(id);
  }, [paused, services.length]);

  const s = services[index] ?? services[0];
  const prev = () => setIndex((i) => (i - 1 + services.length) % services.length);
  const next = () => setIndex((i) => (i + 1) % services.length);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12"
    >
      {/* Left: Clip-path polygon wipe + zoom settle visual + 01 / 04 ring controls */}
      <div className="glass-card rounded-2xl border border-sage p-4 sm:p-5">
        <div key={s.id} className="showcase-wipe overflow-hidden rounded-xl">
          <div className="showcase-zoom">
            <ClinicImage
              src="/images/clinic-space.jpg"
              width={1152}
              height={864}
              sizes="(max-width: 1024px) 100vw, 480px"
              alt={`${s.name} — calm therapy setting`}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 border-t border-sage/70 pt-4">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-medium text-forest tabular-nums">
              0{index + 1} <span className="text-sm text-muted-ink">/ 0{services.length}</span>
            </span>
            <div className="flex items-center gap-2" role="tablist" aria-label="Session formats">
              {services.map((item, i) => {
                const active = i === index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={item.name}
                    onClick={() => setIndex(i)}
                    className="relative flex h-6 w-6 items-center justify-center rounded-full"
                  >
                    {active && !paused ? (
                      <svg viewBox="0 0 24 24" className="absolute inset-0 -rotate-90" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-sage" />
                        <circle
                          key={`${index}-ring`}
                          cx="12"
                          cy="12"
                          r="9"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          pathLength={100}
                          strokeDasharray="100"
                          className="ring-loader-active text-terracotta"
                        />
                      </svg>
                    ) : null}
                    <span
                      className={`h-2 w-2 rounded-full transition-colors ${
                        active ? "bg-tide" : "bg-sage hover:bg-forest/50"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous session type"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-sage bg-white/80 text-forest transition duration-300 hover:border-tide hover:bg-tide hover:text-cream"
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next session type"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-sage bg-white/80 text-forest transition duration-300 hover:border-tide hover:bg-tide hover:text-cream"
            >
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Right: Synchronized session details */}
      <div key={`${s.id}-copy`} className="panel-reveal">
        <p className="text-sm font-medium text-terracotta">
          {modeLabel(s)} · {s.durationMin} minutes
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
          <h3 className="font-display text-[clamp(1.85rem,4vw,2.65rem)] leading-tight font-medium text-forest">
            {s.name}
          </h3>
          <span className="font-display text-2xl font-medium text-tide">
            {formatINR(s.priceInr)}
          </span>
        </div>
        <p className="mt-4 max-w-[54ch] text-muted-ink">{s.description}</p>

        <ul className="mt-6 space-y-2.5 border-y border-sage/80 py-5">
          {s.features.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-forest">
              <Check size={18} aria-hidden="true" className="mt-1 shrink-0 text-terracotta" />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap items-center gap-6">
          <BookLink href={`/book?service=${s.id}`}>
            Book this session <ArrowRight size={18} aria-hidden="true" />
          </BookLink>
          <AdaLink href="/services" label="Compare all fees" />
        </div>
      </div>
    </div>
  );
}
