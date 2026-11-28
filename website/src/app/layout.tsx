import type { Metadata, Viewport } from "next";
import "@fontsource/bricolage-grotesque/800.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./globals.css";
import { site } from "@/content/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/SmoothScroll";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Uptime: learn computers by using one", template: "%s · Uptime" },
  description: site.description,
  applicationName: "Uptime",
  authors: [{ name: site.team }],
  keywords: ["learn Linux on phone", "Linux terminal app", "learn Git", "AWS for students", "coding on phone", "system design lab", "Tamil coding app", "Uptime"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Uptime",
    title: "Uptime: learn computers by using one",
    description: "A real Linux computer, a code editor and a cloud lab, on the phone you already own.",
    url: "/",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Uptime: learn computers by using one",
    description: "A real Linux computer, a code editor and a cloud lab, on the phone you already own.",
  },
  robots: { index: true, follow: true },
  category: "education",
};

export const viewport: Viewport = {
  themeColor: "#fafaf8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MobileApplication",
  name: "Uptime",
  operatingSystem: "Android, iOS, Web",
  applicationCategory: "EducationalApplication",
  description: site.description,
  inLanguage: ["en", "ta"],
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  author: { "@type": "Organization", name: site.team },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <SmoothScroll />
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
