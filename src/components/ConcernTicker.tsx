import Link from "next/link";

const CONCERNS = [
  { label: "Anxiety", href: "/#how-i-can-help" },
  { label: "Low mood", href: "/#how-i-can-help" },
  { label: "Relationships", href: "/book?service=couples-therapy" },
  { label: "Stress", href: "/#how-i-can-help" },
  { label: "Trauma", href: "/#how-i-can-help" },
  { label: "Teens and parents", href: "/book?service=teen-support" },
];

function Track({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul
      aria-hidden={hidden || undefined}
      className={`flex shrink-0 items-center gap-8 pr-8 sm:gap-12 sm:pr-12 ${hidden ? "ticker-dup" : ""}`}
    >
      {CONCERNS.map((c) => (
        <li key={c.label} className="flex shrink-0 items-center gap-8 sm:gap-12">
          <Link
            href={c.href}
            tabIndex={hidden ? -1 : undefined}
            className="font-display text-[1.15rem] font-medium whitespace-nowrap text-forest transition-colors hover:text-terracotta sm:text-[1.35rem]"
          >
            {c.label}
          </Link>
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
        </li>
      ))}
    </ul>
  );
}

/** C3: CSS-only concern marquee (40s loop, duplicated track, pause on hover/focus-within,
 *  static single track when prefers-reduced-motion is enabled). */
export default function ConcernTicker() {
  return (
    <section aria-label="Areas of support" className="ticker-wrap overflow-x-clip border-y border-sage/80 bg-cream/55 py-4 backdrop-blur-md">
      <div className="ticker-track">
        <Track />
        <Track hidden />
      </div>
    </section>
  );
}
