import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import { Section, Reveal, BookLink } from "@/components/ui";
import { ARTICLES } from "@/lib/content";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = ARTICLES.find((x) => x.slug === slug);
  if (!a) return {};
  return { title: a.title, description: a.excerpt, openGraph: { title: a.title, description: a.excerpt, type: "article", publishedTime: a.publishedAt } };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = ARTICLES.find((x) => x.slug === slug);
  if (!a) notFound();
  const others = ARTICLES.filter((x) => x.slug !== slug).slice(0, 2);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Article",
    headline: a.title, description: a.excerpt, datePublished: a.publishedAt,
    author: { "@type": "Person", name: "Dr Deepika Chandra" },
  };
  return (
    <Section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="max-w-3xl">
        <Reveal>
          <Link href="/resources" className="inline-flex min-h-[44px] items-center gap-2 font-medium text-deep-sage hover:text-terracotta"><ArrowLeft size={18} aria-hidden="true" /> All resources</Link>
          <h1 className="mt-4 font-display text-[clamp(1.9rem,5.5vw,2.8rem)] leading-tight font-medium text-forest">{a.title}</h1>
          <p className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-ink">
            <span>By Dr Deepika Chandra</span>
            <span>{new Date(a.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
            <span className="inline-flex items-center gap-1.5"><Clock3 size={15} aria-hidden="true" /> {a.readingMinutes} min read</span>
          </p>
        </Reveal>
        <Reveal className="mt-8">
          {a.body.map((p, i) => <p key={i} className="mt-5 max-w-[65ch] text-[1.08rem] leading-relaxed text-forest">{p}</p>)}
        </Reveal>
        <Reveal className="mt-12">
          <div className="border-l-2 border-terracotta pl-6 sm:pl-7">
            <p className="font-display text-xl font-medium text-forest">This resonated?</p>
            <p className="mt-2 max-w-[60ch] text-muted-ink">Articles can inform, but a conversation can change things. If you'd like support, a free intro call is a gentle place to start.</p>
            <div className="mt-5"><BookLink href="/book?service=intro-call">Book a free intro call</BookLink></div>
          </div>
        </Reveal>
        <div className="mt-14">
          <h2 className="font-display text-2xl font-medium text-forest">Keep reading</h2>
          <div className="mt-5 border-b border-sage/60">
            {others.map((o) => (
              <Link key={o.slug} href={`/resources/${o.slug}`} className="group flex items-baseline justify-between gap-6 border-t border-sage/60 py-5">
                <span>
                  <span className="font-display text-lg font-medium text-forest group-hover:text-deep-sage sm:text-xl">{o.title}</span>
                  <span className="mt-1 block max-w-[60ch] text-sm text-muted-ink">{o.excerpt}</span>
                </span>
                <ArrowRight size={18} aria-hidden="true" className="shrink-0 text-deep-sage transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </article>
    </Section>
  );
}
