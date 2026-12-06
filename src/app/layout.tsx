import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { BrandSprite } from "@/components/brand/wordmark";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { MotionProvider } from "@/components/motion/motion-provider";
import { JsonLd } from "@/components/seo/json-ld";
import { baseOpenGraph, defaultShareImage } from "@/lib/metadata";
import { indexable, site } from "@/lib/site";
import { organizationJsonLd } from "@/lib/structured-data";
import "./globals.css";

const display = localFont({
  src: [
    { path: "../fonts/cormorant-garamond-latin-wght-normal.woff2", weight: "300 700", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-wght-italic.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--font-display-family",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const sans = localFont({
  src: "../fonts/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  style: "normal",
  variable: "--font-sans-family",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Major Estates | Independent estate & letting agents in Harrow",
    template: "%s | Major Estates",
  },
  description: site.description,
  applicationName: site.name,
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: { ...baseOpenGraph, images: [defaultShareImage] },
  twitter: { card: "summary_large_image", images: [defaultShareImage] },
  // Until the real domain is configured, and on previews, ask search engines not to index (see src/lib/site.ts).
  robots: indexable ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#18020f",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" data-scroll-behavior="smooth" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-dvh bg-ivory text-ink">
        <noscript>
          <style>{"[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}"}</style>
        </noscript>
        <BrandSprite />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <MotionProvider>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <SiteFooter />
        </MotionProvider>
        <JsonLd data={organizationJsonLd()} />
      </body>
    </html>
  );
}
