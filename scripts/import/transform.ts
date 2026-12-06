/**
 * Turn parsed source listings into website records.
 *
 * Everything here is derived from what the agent published. Where the source is
 * silent the field stays null; nothing is estimated or embellished.
 */
import type { DescriptionBlock, ListingType, PropertyCategory, PropertyLocation, PropertyStatus } from "../../src/types/property";
import { SOURCE_BASE } from "./config";
import type { RawCard, RawListing } from "./parse";

const COUNTIES = /^(middlesex|greater london|hertfordshire|herts|buckinghamshire|bucks|surrey|essex|kent|london borough of .+)$/i;
const POSTCODE = /^([A-Z]{1,2}\d[A-Z\d]?)(\s*\d[A-Z]{2})?$/i;
const TRAILING_POSTCODE = /^(.*?)[\s,]+([A-Z]{1,2}\d[A-Z\d]?)(\s*\d[A-Z]{2})?$/i;
/** Places that appear at the end of a published address segment, longest first. */
const KNOWN_TOWNS = [
  "Harrow Weald", "North Harrow", "South Harrow", "Rayners Lane", "Hatch End", "Harrow on the Hill",
  "Wealdstone", "Harrow", "Wembley", "Pinner", "Stanmore", "Edgware", "Watford", "Northolt",
  "Ruislip", "Northwood", "Southall", "Kenton", "Eastcote", "Greenford", "London",
];

/** Only applied to segments published entirely in lower case, e.g. "harrow". */
const titleCase = (s: string) => s.toLowerCase().replace(/\b([a-z])/g, (c) => c.toUpperCase());

/** Tidy spacing/case of a published address without changing what it says. */
export function tidyAddress(address: string): string {
  return address
    .split(",")
    .map((seg) => seg.trim())
    .filter(Boolean)
    .map((seg) => {
      const pc = seg.match(POSTCODE);
      if (pc) return seg.toUpperCase().replace(/\s+/g, " ");
      return seg === seg.toLowerCase() ? titleCase(seg) : seg;
    })
    .join(", ");
}

export function parseLocation(address: string, coords: { lat: number; lng: number } | null): PropertyLocation {
  const displayAddress = tidyAddress(address);
  let postcodeDistrict: string | null = null;
  const segments: string[] = [];
  for (const raw of displayAddress.split(",").map((s) => s.trim())) {
    const pc = raw.match(POSTCODE);
    if (pc) {
      postcodeDistrict ??= pc[1].toUpperCase();
      continue;
    }
    const trailing = raw.match(TRAILING_POSTCODE);
    if (trailing && /\d/.test(trailing[2])) {
      postcodeDistrict ??= trailing[2].toUpperCase();
      segments.push(trailing[1].trim());
      continue;
    }
    if (COUNTIES.test(raw)) continue;
    segments.push(raw);
  }
  let town: string | null = null;
  for (let i = segments.length - 1; i >= 0 && !town; i--) {
    const seg = segments[i];
    if (/^(ground|first|second|top) floor$/i.test(seg)) continue;
    const known = KNOWN_TOWNS.find((t) => new RegExp(`(^|\\s)${t}$`, "i").test(seg));
    town = known ?? (segments.length > 1 && i === segments.length - 1 ? seg : null);
  }
  return {
    displayAddress,
    town,
    postcodeDistrict,
    lat: coords?.lat ?? null,
    lng: coords?.lng ?? null,
  };
}

export function mapStatus(label: string, listingType: ListingType): PropertyStatus {
  const l = label.toLowerCase();
  if (listingType === "rent") {
    if (/let agreed|^let$/.test(l)) return "let-agreed";
    if (/under offer/.test(l)) return "under-offer";
    return "to-rent";
  }
  if (/sold subject to contract|sold stc|sstc/.test(l)) return "sold-stc";
  if (/^sold/.test(l)) return "sold";
  if (/under offer/.test(l)) return "under-offer";
  return "for-sale";
}

export function categorise(type: string): PropertyCategory {
  if (/bungalow/i.test(type)) return "bungalow";
  if (/office|retail|shop|commercial|industrial|warehouse|restaurant/i.test(type)) return "commercial";
  if (/flat|apartment|maisonette|studio|penthouse/i.test(type)) return "flat";
  if (/terrace|detached|semi|house|cottage|town/i.test(type)) return "house";
  return "other";
}

const TYPE_NOUNS: Record<string, string> = {
  terraced: "terraced house",
  "semi-detached": "semi-detached house",
  "end of terrace": "end of terrace house",
  detached: "detached house",
  "ground flat": "ground floor flat",
  "ground maisonette": "ground floor maisonette",
};

export function buildTitle(type: string, bedrooms: number | null, listingType: ListingType): string {
  const noun = TYPE_NOUNS[type.toLowerCase()] ?? type.toLowerCase();
  const suffix = listingType === "sale" ? "for sale" : "to rent";
  if (/studio/i.test(type)) return `Studio ${suffix}`;
  if (bedrooms && bedrooms > 0) return `${bedrooms} bedroom ${noun} ${suffix}`;
  // Without a published bedroom count, avoid implying a whole house ("Terraced property").
  const phrase = categorise(type) === "house" ? `${type.toLowerCase()} property` : noun;
  return `${phrase.charAt(0).toUpperCase()}${phrase.slice(1)} ${suffix}`;
}

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildSlug(location: PropertyLocation, id: string): string {
  const parts = location.displayAddress
    .split(",")
    .map((s) => s.trim())
    .filter((s) => !COUNTIES.test(s) && !POSTCODE.test(s))
    .map((s) => {
      const trailing = s.match(TRAILING_POSTCODE);
      return trailing && /\d/.test(trailing[2]) ? trailing[1].trim() : s;
    });
  const numericId = id.replace(/^Majorestates-/i, "");
  return slugify(`${parts.join(" ")} ${numericId}`);
}

function summarise(description: DescriptionBlock[], fallback: string | null): string {
  const first = description.find((b) => b.type === "p" && b.text.length > 60) as { text: string } | undefined;
  const text = first?.text ?? fallback ?? "";
  if (text.length <= 220) return text;
  const cut = text.slice(0, 220);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "")}…`;
}

/** Qualifiers and sale methods are only taken from explicit wording in the listing. */
function detectQualifiers(raw: RawListing): { priceQualifier: string | null; saleMethod: string | null } {
  const text = [raw.priceText, ...raw.description.map((b) => (b.type === "list" ? b.items.join(" ") : b.text))].join(" ");
  let priceQualifier: string | null = null;
  if (/starting bid\s*£\s?[\d,]+/i.test(text)) priceQualifier = "Starting bid";
  else if (/guide price/i.test(raw.priceText)) priceQualifier = "Guide price";
  else if (/offers in excess of|oieo/i.test(raw.priceText)) priceQualifier = "Offers in excess of";
  else if (/offers over/i.test(raw.priceText)) priceQualifier = "Offers over";
  const saleMethod = /online bidding|online auction|modern method of auction|auction lot/i.test(text) ? "Online auction" : null;
  return { priceQualifier, saleMethod };
}

export interface DraftProperty {
  raw: RawListing;
  card: RawCard;
  listingType: ListingType;
  fields: {
    id: string;
    slug: string;
    title: string;
    location: PropertyLocation;
    listingType: ListingType;
    status: PropertyStatus;
    statusLabel: string;
    price: number | null;
    priceLabel: string;
    priceQualifier: string | null;
    feesApply: boolean;
    saleMethod: string | null;
    bedrooms: number | null;
    bathrooms: number | null;
    receptions: number | null;
    propertyType: string;
    category: PropertyCategory;
    tenure: string | null;
    summary: string;
    description: DescriptionBlock[];
    features: string[];
    virtualTourUrl: string | null;
    sourceUrl: string;
    sourceOrder: number;
  };
}

export function toDraft(raw: RawListing, card: RawCard, listingType: ListingType, sourceOrder: number): DraftProperty {
  const location = parseLocation(raw.address ?? "", raw.coords);
  const propertyType = raw.propertyType ?? "Property";
  const statusLabel = raw.statusLabel ?? (listingType === "sale" ? "For Sale" : "To Let");
  return {
    raw,
    card,
    listingType,
    fields: {
      id: raw.id,
      slug: buildSlug(location, raw.id),
      title: buildTitle(propertyType, raw.bedrooms, listingType),
      location,
      listingType,
      status: mapStatus(statusLabel, listingType),
      statusLabel,
      price: raw.price,
      priceLabel: raw.priceText || "Price on application",
      ...detectQualifiers(raw),
      feesApply: raw.feesApply,
      bedrooms: raw.bedrooms,
      bathrooms: raw.bathrooms,
      receptions: raw.receptions,
      propertyType,
      category: categorise(propertyType),
      tenure: raw.tenure,
      summary: summarise(raw.description, raw.ogDescription),
      description: raw.description,
      features: raw.features,
      virtualTourUrl: raw.virtualTour,
      sourceUrl: SOURCE_BASE + card.href,
      sourceOrder,
    },
  };
}
