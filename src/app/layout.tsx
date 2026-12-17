import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AmbientVideo from "@/components/AmbientVideo";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import WhatsAppFloatGate from "@/components/WhatsAppFloatGate";
import { SITE } from "@/lib/content";

/* Self-hosted Fontshare faces (woff2 in ./fonts):
   Erode for display (500/600), Switzer for body (400/500 only — no other
   weights are declared, and font-synthesis is disabled in globals.css,
   so bold text renders in the real 500 face, never faux-bold).
   Both families are used above the fold, so next/font preloads them. */
const erode = localFont({
  src: [
    { path: "./fonts/Erode-Medium.woff2", weight: "500" },
    { path: "./fonts/Erode-SemiBold.woff2", weight: "600" },
  ],
  variable: "--font-erode",
  display: "swap",
  preload: true,
});
const generalSans = localFont({
  src: [
    { path: "./fonts/Switzer-Regular.woff2", weight: "400" },
    { path: "./fonts/Switzer-Medium.woff2", weight: "500" },
  ],
  variable: "--font-general",
  display: "swap",
  preload: true,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F7F5F0",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Dr Deepika Chandra Clinic — Therapy & Counselling",
    template: "%s | Dr Deepika Chandra Clinic",
  },
  description: SITE.description,
  keywords: ["therapy", "counselling", "psychologist", "anxiety therapy", "online therapy India"],
  authors: [{ name: "Dr Deepika Chandra" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SITE.name,
    title: "Dr Deepika Chandra Clinic — A calm space to be heard",
    description: SITE.description,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Dr Deepika Chandra Clinic" }],
  },
  twitter: { card: "summary_large_image", title: SITE.name, description: SITE.description },
  robots: { index: true, follow: true },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "MedicalBusiness"],
  name: SITE.name,
  description: SITE.description,
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  telephone: SITE.phoneDisplay,
  email: SITE.email,
  knowsLanguage: ["English", "Hindi"],
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "10:00", closes: "18:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday"], opens: "10:00", closes: "14:00" },
  ],
  founder: { "@type": "Person", name: "Dr Deepika Chandra", jobTitle: "Therapist & Counsellor" },
  medicalSpecialty: "Psychiatric",
  availableService: ["Individual therapy", "Couples therapy", "Teen support", "Anxiety therapy", "Stress counselling"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${erode.variable} ${generalSans.variable}`}>
      <body className="min-h-screen font-sans">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60] focus:bg-tide focus:px-5 focus:py-2 focus:text-cream">
          Skip to main content
        </a>
        <AmbientVideo />
        <Header />
        <main id="main" className="relative z-10">{children}</main>
        <Footer />
        <WhatsAppFloatGate>
          <WhatsAppFloat />
        </WhatsAppFloatGate>
      </body>
    </html>
  );
}
