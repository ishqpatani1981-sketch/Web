import type { Metadata } from "next";
import { site } from "@/lib/site";

export type ShareImage = { url: string; width?: number; height?: number; alt: string };

/** Default share image, built by scripts/media/build-share-image.ts. Listings use their own first photo. */
export const defaultShareImage: ShareImage = {
  url: "/og/major-estates.jpg",
  width: 1200,
  height: 630,
  alt: "Major Estates: Find Your Place in Something Extraordinary. Independent estate and letting agents in Wealdstone, Harrow.",
};

/**
 * Open Graph fields every page shares. A page that sets `openGraph` replaces the
 * layout's whole object (metadata merges shallowly), so pages spread this in.
 */
export const baseOpenGraph = { type: "website", siteName: site.name, locale: "en_GB" } as const;

/**
 * Title, description, canonical URL and share tags for a page, all kept in step.
 * `shareTitle` is what social networks show; by default the page title plus the site name.
 */
export function pageMetadata({
  title,
  description,
  path,
  shareTitle,
  images = [defaultShareImage],
}: {
  title: string | { absolute: string };
  description: string;
  path: string;
  shareTitle?: string;
  images?: ShareImage[];
}): Metadata {
  const ogTitle = shareTitle ?? (typeof title === "string" ? `${title} | ${site.name}` : title.absolute);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...baseOpenGraph, title: ogTitle, description, url: path, images },
    twitter: { card: "summary_large_image", title: ogTitle, description, images },
  };
}

/** Cuts text to at most `max` characters at a word boundary, adding an ellipsis when it had to cut. */
export function clip(text: string, max = 200): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const atWord = cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.–-]+$/, "");
  return `${atWord || cut}…`;
}
