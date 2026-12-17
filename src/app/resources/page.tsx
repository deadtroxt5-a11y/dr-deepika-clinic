import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeading, Reveal } from "@/components/ui";
import { ARTICLES } from "@/lib/content";

export const metadata: Metadata = {
  title: "Resources",
  description: "Gentle, practical reading on anxiety, therapy, online sessions and supporting teenagers — from Dr Deepika Chandra Clinic.",
};

export default function ResourcesPage() {
  return (
    <Section>
      <SectionHeading eyebrow="Resources" title="Reading for steadier days" intro="Short, honest articles on the questions people bring to therapy most — written to help, not to overwhelm." />
      <div className="mt-12 max-w-3xl border-b border-sage/60">
        {ARTICLES.map((a) => (
          <Link key={a.slug} href={`/resources/${a.slug}`} className="group block border-t border-sage/60 py-8">
            <h2 className="font-display text-[clamp(1.4rem,3.5vw,1.9rem)] leading-snug font-medium text-forest group-hover:text-deep-sage">{a.title}</h2>
            <p className="mt-2 max-w-[65ch] text-muted-ink">{a.excerpt}</p>
            <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-ink">
              <span>{a.readingMinutes} min read</span>
              <span aria-hidden="true">·</span>
              <span>{new Date(a.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-deep-sage">Read <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></span>
            </p>
          </Link>
        ))}
      </div>
      <Reveal className="mt-10">
        <p className="text-muted-ink">Reading is a start — talking it through with a professional often helps more. <Link href="/book?service=intro-call" className="font-medium text-deep-sage underline underline-offset-4 hover:text-terracotta">Book a free intro call</Link>.</p>
      </Reveal>
    </Section>
  );
}
