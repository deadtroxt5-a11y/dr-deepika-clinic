import Link from "next/link";
import Image, { type ImageProps } from "next/image";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
export { default as Reveal } from "./Reveal";

/* Botanical Pine + Alabaster — sculptural, high-contrast primary actions */
export const btnPrimary =
  "btn-slide inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-tide px-7 py-3 text-base font-medium text-cream shadow-[var(--shadow-soft)] transition hover:bg-[#13221D] disabled:cursor-not-allowed disabled:opacity-60";
export const btnSecondary =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-forest/25 bg-white/70 px-7 py-3 text-base font-medium text-forest backdrop-blur-sm transition hover:border-forest/60 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60";
/* For dark (Pine) sections */
export const btnCream =
  "btn-slide inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-cream px-7 py-3 text-base font-medium text-tide transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60";

/** C7: Two stacked label spans for pure-CSS 250ms hover/focus-visible slide. */
export function SlideLabel({ children }: { children: ReactNode }) {
  return (
    <span className="btn-slide-wrap">
      <span className="btn-slide-primary">{children}</span>
      <span className="btn-slide-clone" aria-hidden="true">{children}</span>
    </span>
  );
}

/** C2: Pure-CSS staggered line reveal (700ms, 90ms/line, once on load). */
export function HeadlineReveal({ lines, className = "" }: { lines: string[]; className?: string }) {
  return (
    <span className={className}>
      {lines.map((line, i) => (
        <span key={line} className="block overflow-clip pb-[0.08em] -mb-[0.08em]">
          <span
            className="inline-block headline-line"
            style={{ animationDelay: `${i * 90}ms` }}
          >
            {line}
            {i < lines.length - 1 ? " " : ""}
          </span>
        </span>
      ))}
    </span>
  );
}

export const CLINIC_SPACE_BLUR =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAJCAYAAAAGuM1UAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAGpSURBVChTHc3taxJxAMDx+xt616teRjGoN1FvCtYDo9abLdIeDFosjJzVympa0m+7F9vQQTQjpIKsK7Fb+bTyTnfOU4/Q2sTdQmONvetFezHq/oBvtD/gw0dyHKcXEOnkczEj3xFZNSFqi7owzZIwDV0Yel4U8qpIq29EIZ8UkuP8jQAY80niMw+o6B9YaTVY/9mhs7pM66tFo16mWv5E09KRtrY2xX8wpzxDBK6gKnFqZgl7ZZlup41VXcDQcmj5j1RK80iO82cbZFMviY6PkkrEyMwpNBt1fnTt7W213cTQsliVIlLNKAjL0qiWsqTfxZmVR4mGfWi5JN/tb7RbDTZ//2Kta/PFLCJ57w6IsdAQppZBTTxl/JaHjBKj3SjzIhokHQtSfPsYe6nOxpqN5Pf3i4n7w0xNBnkyNUbo+jmmQ9cI+1wM9e3j9oXjyN5+Ho24qXx+j+Q+e1BcdB/isuckN68O4unbj/tYD66jPZw+sIszh/cQvNRL2DtAfDKAtHPvjsiJU7uRAx6E/zwjriNM+AaZfTiMMn2DXOwei69lFl7JWKkI/wAJzip5E9+oHQAAAABJRU5ErkJggg==";

/** C4 + C8: Raster image with next/image blur placeholder + scroll-driven clip-path reveal. */
export function ClinicImage({
  className = "",
  blurDataURL = CLINIC_SPACE_BLUR,
  ...props
}: Omit<ImageProps, "placeholder"> & { blurDataURL?: string }) {
  return (
    <Image
      placeholder="blur"
      blurDataURL={blurDataURL}
      className={`img-reveal block h-auto w-full object-cover ${className}`}
      {...props}
    />
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1160px] px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function Section({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`relative z-10 py-16 sm:py-24 ${className}`}>
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, intro, align = "left" }: { eyebrow?: string; title: string; intro?: string; align?: "center" | "left" }) {
  const alignCls = align === "center" ? "text-center mx-auto items-center" : "text-left items-start";
  return (
    <Reveal className={`flex max-w-2xl flex-col ${alignCls}`}>
      {eyebrow ? (
        <p className="mb-3 text-[0.95rem] font-medium text-terracotta">{eyebrow}</p>
      ) : null}
      <h2 className="font-display text-[clamp(1.85rem,4.5vw,2.75rem)] leading-[1.1] font-medium text-forest">{title}</h2>
      {intro ? <p className="mt-4 max-w-[60ch] text-muted-ink">{intro}</p> : null}
    </Reveal>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`border border-sage bg-white/90 p-7 ${className}`}>{children}</div>;
}

export function BookLink({ children, className = btnPrimary, href = "/book" }: { children: ReactNode; className?: string; href?: string }) {
  const isPrimary = className === btnPrimary || className === btnCream;
  return (
    <Link href={href} className={className}>
      {isPrimary ? <SlideLabel>{children}</SlideLabel> : children}
    </Link>
  );
}

/** Aventura-style diagonal corner arrow swap (exits top-right, enters bottom-left). */
export function DiagonalArrow({ size = 16 }: { size?: number }) {
  return (
    <span className="ada-arrow" aria-hidden="true">
      <ArrowUpRight size={size} />
      <ArrowUpRight size={size} />
    </span>
  );
}

/** Aventura-style rolling text link with dual sweeping underline & optional diagonal arrow. */
export function AdaLink({
  href,
  label,
  arrow = true,
  className = "",
}: {
  href: string;
  label: string;
  arrow?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={`ada-link inline-flex min-h-[44px] items-center font-medium text-forest ${className}`}>
      <span className="ada-underline">
        <span className="ada-link-roll">
          <span>{label}</span>
          <span aria-hidden="true">{label}</span>
        </span>
      </span>
      {arrow ? <DiagonalArrow size={16} /> : null}
    </Link>
  );
}
