/**
 * Server-side access to the imported listings.
 *
 * The records come from src/data/listings.generated.json, written by
 * `npm run import:listings` (see docs/LISTINGS.md). They are validated against the
 * schema when this module loads, so a malformed import fails the build instead of
 * reaching visitors.
 */
import "server-only";
import { datasetSchema } from "@/lib/property-schema";
import { isAvailable } from "@/lib/property-search";
import type { ListingType, Property, PropertyCardData } from "@/types/property";
import importReport from "./import-report.json";
import raw from "./listings.generated.json";

const properties: readonly Property[] = Object.freeze(datasetSchema.parse(raw) as Property[]);
const bySlug = new Map(properties.map((p) => [p.slug, p]));

export const listingsImportedAt: string = importReport.importedAt;

/** e.g. "6 December 2026", for "listings last updated" notes. */
export const listingsUpdatedLabel: string = new Date(listingsImportedAt).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/London",
});

export function getAllProperties(): readonly Property[] {
  return properties;
}

export function getPropertyBySlug(slug: string): Property | undefined {
  return bySlug.get(slug);
}

export function getPropertySlugs(): string[] {
  return properties.map((p) => p.slug);
}

/** Live counts for headings and the hero, e.g. "13 homes for sale". */
export function getAvailability() {
  const count = (type: ListingType, onlyAvailable: boolean) =>
    properties.filter((p) => p.listingType === type && (!onlyAvailable || isAvailable(p.status))).length;
  return {
    total: properties.length,
    sale: { total: count("sale", false), available: count("sale", true) },
    rent: { total: count("rent", false), available: count("rent", true) },
  };
}

/**
 * Listings for the home page gallery: available now, in the agent's own order,
 * alternating sales and lettings, preferring listings whose lead photo is large
 * enough to be shown big. This is a display choice, not a claim about the homes.
 */
export function getShowcaseProperties(limit = 8): Property[] {
  const candidates = (type: ListingType) =>
    properties
      .filter((p) => p.listingType === type && isAvailable(p.status))
      .sort((a, b) => Number(b.images[0].width >= 1000) - Number(a.images[0].width >= 1000) || a.sourceOrder - b.sourceOrder);
  const sale = candidates("sale");
  const rent = candidates("rent");
  const picked: Property[] = [];
  for (let i = 0; picked.length < limit && (i < sale.length || i < rent.length); i++) {
    if (sale[i]) picked.push(sale[i]);
    if (rent[i] && picked.length < limit) picked.push(rent[i]);
  }
  return picked;
}

/** Similar listings for a detail page: same market, nearest in price, same area first. */
export function getRelatedProperties(property: Property, limit = 3): Property[] {
  const score = (p: Property) => {
    let s = 0;
    if (isAvailable(p.status)) s += 4;
    if (p.location.town && p.location.town === property.location.town) s += 2;
    if (p.category === property.category) s += 1;
    if (p.price !== null && property.price !== null && property.price > 0) {
      s -= Math.min(Math.abs(p.price - property.price) / property.price, 1) * 3;
    }
    return s;
  };
  return properties
    .filter((p) => p.id !== property.id && p.listingType === property.listingType)
    .map((p) => ({ p, s: score(p) }))
    .sort((a, b) => b.s - a.s || a.p.sourceOrder - b.p.sourceOrder)
    .slice(0, limit)
    .map(({ p }) => p);
}

/** Towns and postcode districts that appear in the listings, for the location suggestions. */
export function getLocationSuggestions(): string[] {
  const counts = new Map<string, number>();
  for (const p of properties) {
    for (const key of [p.location.town, p.location.postcodeDistrict]) {
      if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => name);
}

/* ------------------------------------------------------------------------------------------------
 * Card data: the slice of a listing that list views need, small enough to send to the browser.
 * ---------------------------------------------------------------------------------------------- */

export function toCardData(p: Property, imageLimit = 1): PropertyCardData {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    location: p.location,
    listingType: p.listingType,
    status: p.status,
    statusLabel: p.statusLabel,
    price: p.price,
    priceLabel: p.priceLabel,
    priceQualifier: p.priceQualifier,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    receptions: p.receptions,
    propertyType: p.propertyType,
    category: p.category,
    sourceOrder: p.sourceOrder,
    images: p.images.slice(0, imageLimit),
    imageCount: p.images.length,
    hasFloorplan: p.floorplans.length > 0,
  };
}
