/**
 * The slug of every imported listing, for the request proxy (src/proxy.ts). The import
 * writes listing-slugs.generated.json next to listings.generated.json; loading the small
 * list keeps the full dataset out of the proxy.
 */
import slugs from "./listing-slugs.generated.json";

export const listingSlugs: ReadonlySet<string> = new Set(slugs);

/**
 * Prerendered as the listing "not found" page with a 404 status, and where the proxy sends
 * the address of any home that is not listed. Real slugs always end in the listing number,
 * so this can never be one of them.
 */
export const MISSING_LISTING_SLUG = "not-listed";
