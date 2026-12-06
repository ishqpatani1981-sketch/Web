import type { MetadataRoute } from "next";
import { absoluteUrl, indexable } from "@/lib/site";

/** Open to crawlers only once the site is live on its real domain (see `indexable` in src/lib/site.ts). */
export default function robots(): MetadataRoute.Robots {
  if (!indexable) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
