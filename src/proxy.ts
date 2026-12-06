import { NextResponse, type NextRequest } from "next/server";
import { listingSlugs, MISSING_LISTING_SLUG } from "@/data/listing-slugs";

/**
 * Answers the address of a home that is not listed (for example an old link to a home that
 * has since been sold or withdrawn) with the listing "not found" page and a real 404 status.
 *
 * With Cache Components the listing page could only report a missing home after its
 * response had started, so the status would stay at 200 and the first visit would be an
 * empty page until scripts loaded. Checking the slug here, before rendering, avoids both.
 */
export function proxy(request: NextRequest) {
  let slug: string;
  try {
    slug = decodeURIComponent(request.nextUrl.pathname.slice("/properties/".length));
  } catch {
    slug = "";
  }
  if (listingSlugs.has(slug) || slug === MISSING_LISTING_SLUG) return NextResponse.next();
  return NextResponse.rewrite(new URL(`/properties/${MISSING_LISTING_SLUG}`, request.url));
}

export const config = {
  // Listing pages only; everything else is served without running the proxy.
  matcher: "/properties/:slug",
};
