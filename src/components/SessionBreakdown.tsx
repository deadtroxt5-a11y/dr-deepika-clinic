"use client";
import { useState } from "react";

const PHASES = [
  {
    window: "00 – 10 min",
    title: "Arriving & settling in",
    summary: "No cold intake interrogation. We start with what feels most present today and check your comfort in the room or on video.",
  },
  {
    window: "10 – 40 min",
    title: "Unpacking at your pace",
    summary: "We trace what has been draining or worrying you, notice recurring patterns gently, and pause whenever something feels heavy.",
  },
  {
    window: "40 – 50 min",
    title: "A gentle, honest plan",
    summary: "Before finishing, we summarise one or two clear takeaways and agree whether meeting weekly, fortnightly, or pausing feels right.",
  },
];

export default function SessionBreakdown() {
  const [active, setActive] = useState(0);
  const current = PHASES[active];

  return (
    <div className="glass-card rounded-2xl border border-sage p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
        <p className="text-sm font-medium text-terracotta">Inside your first 50 minutes</p>
        <p className="text-xs text-muted-ink">Tap a segment to preview</p>
      </div>

      {/* Smooth sliding segment progress rail */}
      <div aria-hidden="true" className="relative h-[2px] w-full overflow-hidden bg-sage/60">
        <div
          className="h-full w-1/3 bg-terracotta transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(${active * 100}%)` }}
        />
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-3" role="tablist" aria-label="50-minute session timeline">
        {PHASES.map((p, i) => {
          const isSelected = active === i;
          return (
            <button
              key={p.window}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActive(i)}
              className={`rounded-xl border px-4 py-3 text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isSelected
                  ? "border-tide bg-tide text-cream shadow-[var(--shadow-soft)]"
                  : "border-sage bg-cream/70 text-forest hover:-translate-y-0.5 hover:bg-white"
              }`}
            >
              <span className={`block text-xs font-medium tabular-nums ${isSelected ? "text-[#D5D1C8]" : "text-terracotta"}`}>
                {p.window}
              </span>
              <span className="mt-1 block font-display text-base font-medium">{p.title}</span>
            </button>
          );
        })}
      </div>

      <div key={current.window} role="tabpanel" className="panel-reveal mt-6 border-l-2 border-terracotta pl-4 sm:pl-5">
        <p className="font-display text-lg font-medium text-forest">{current.title}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-ink sm:text-base">{current.summary}</p>
      </div>
    </div>
  );
}
