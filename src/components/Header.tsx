"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { X, CalendarHeart } from "lucide-react";
import { btnPrimary, SlideLabel } from "./ui";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services & fees" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/resources", label: "Resources" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-[60] border-b bg-cream transition-[border-color,box-shadow] duration-200 ${
        scrolled || open
          ? "border-sage shadow-[0_10px_30px_-18px_rgba(27,46,40,0.18)]"
          : "border-sage/50"
      }`}
    >
      <div aria-hidden="true" className="scroll-meter absolute top-0 right-0 left-0 h-[2px] bg-terracotta" />
      <div className="mx-auto flex min-h-[70px] w-full max-w-[1160px] items-center justify-between gap-3 px-5 sm:px-8">
        <Link href="/" className="flex min-h-[44px] items-center" aria-label="Dr Deepika Chandra Clinic — home">
          <span className="leading-tight">
            <span className="block font-display text-[1.15rem] font-medium text-deep-sage">Dr Deepika Chandra</span>
            <span className="block text-[0.8rem] text-muted-ink">Therapy clinic</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`ada-link flex min-h-[44px] items-center px-3 text-[0.95rem] transition hover:text-deep-sage ${
                  active
                    ? "font-medium text-deep-sage underline decoration-terracotta decoration-2 underline-offset-[7px]"
                    : "text-muted-ink"
                }`}
              >
                <span className="ada-link-roll">
                  <span>{l.label}</span>
                  <span aria-hidden="true">{l.label}</span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex">
            <Link href="/book" className={`${btnPrimary} !px-6`} aria-label="Book a therapy session">
              <SlideLabel><CalendarHeart size={19} aria-hidden="true" /> Book a session</SlideLabel>
            </Link>
          </span>
          <button
            type="button"
            className="ham-btn flex h-11 w-11 items-center justify-center overflow-hidden text-deep-sage transition hover:bg-sage-light/60 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? (
              <X size={24} aria-hidden="true" className="transition-transform duration-300 hover:rotate-90" />
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="overflow-hidden">
                <line x1="3" y1="6" x2="21" y2="6" className="ham-line ham-line-out ham-d1" />
                <line x1="3" y1="12" x2="21" y2="12" className="ham-line ham-line-out ham-d2" />
                <line x1="3" y1="18" x2="21" y2="18" className="ham-line ham-line-out ham-d3" />
                <line x1="3" y1="6" x2="21" y2="6" className="ham-line ham-line-in ham-d1" />
                <line x1="3" y1="12" x2="21" y2="12" className="ham-line ham-line-in ham-d2" />
                <line x1="3" y1="18" x2="21" y2="18" className="ham-line ham-line-in ham-d3" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Smooth mobile menu drawer */}
      <div
        id="mobile-menu"
        aria-hidden={!open}
        className={`overflow-hidden border-t border-sage/70 bg-cream transition-[max-height,opacity] duration-500 ease-[var(--ease-menu)] lg:hidden ${
          open ? "max-h-[480px] opacity-100" : "pointer-events-none max-h-0 border-t-0 opacity-0"
        }`}
      >
        <nav aria-label="Mobile" className="px-5 pt-2 pb-5">
          {LINKS.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                tabIndex={open ? undefined : -1}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[48px] items-center px-3 text-lg transition-colors ${
                  active ? "bg-sage-light/70 font-medium text-deep-sage" : "text-deep-sage"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          <Link href="/book" tabIndex={open ? undefined : -1} className={`${btnPrimary} mt-3 w-full`}>
            <SlideLabel><CalendarHeart size={19} aria-hidden="true" /> Book a session</SlideLabel>
          </Link>
        </nav>
      </div>
    </header>
  );
}
