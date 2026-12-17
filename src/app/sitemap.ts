import type { MetadataRoute } from "next";
import { ARTICLES } from "@/lib/content";

const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "/about", "/services", "/how-it-works", "/book", "/contact", "/resources", "/privacy", "/terms"];
  return [
    ...staticPaths.map((p) => ({ url: `${base}${p}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.8 })),
    ...ARTICLES.map((a) => ({ url: `${base}/resources/${a.slug}`, lastModified: new Date(a.publishedAt), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
