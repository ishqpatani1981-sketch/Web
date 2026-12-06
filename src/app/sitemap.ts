import type { MetadataRoute } from "next";
import { getAllProperties } from "@/data/properties";
import { largeVariant } from "@/lib/media";
import { absoluteUrl } from "@/lib/site";

/**
 * Every public page and every imported listing, with the listing photos as an
 * image sitemap. Built from the same data as the pages, so a listings import
 * updates it on the next build.
 *
 * Search filters are left out: they share the canonical URL of the listing
 * pages above. No lastModified is given because the agent's feed publishes no
 * reliable date for when a listing last changed.
 */
const pages = [
  "/",
  "/properties",
  "/properties?type=sale",
  "/properties?type=rent",
  "/services",
  "/valuation",
  "/about",
  "/contact",
  "/fees",
  "/privacy",
  "/terms",
  "/credits",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pages.map((path) => ({ url: absoluteUrl(path) })),
    ...getAllProperties().map((p) => ({
      url: absoluteUrl(`/properties/${p.slug}`),
      images: p.images.map((image) => absoluteUrl(largeVariant(image).url)),
    })),
  ];
}
