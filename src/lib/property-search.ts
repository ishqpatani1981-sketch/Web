/**
 * Property search: URL parsing, filtering, sorting and pagination.
 *
 * Pure functions with no framework imports, so the same logic runs in Server
 * Components, Client Components and the unit tests (property-search.test.ts).
 *
 * Missing data is never treated as a match. A listing without a published price is
 * excluded whenever a price filter is active, and a listing without a published
 * bedroom count is excluded from "N+ bedrooms" searches. The page tells visitors
 * how many listings were left out for that reason.
 */
import type { ListingType, Property, PropertyCategory, PropertyStatus } from "@/types/property";

export type ListingTypeFilter = ListingType | "all";
export type StatusFilter = "all" | "available" | "under-offer" | "completed";
export type SortOption = "recommended" | "price-desc" | "price-asc" | "beds-desc";
export type BedroomsFilter = "any" | "studio" | "1" | "2" | "3" | "4" | "5";
export type CategoryFilter = PropertyCategory | "all";

export interface SearchFilters {
  type: ListingTypeFilter;
  /** Free text matched against the published address, town and postcode district. */
  location: string;
  /** Whole pounds; sale price or monthly rent depending on `type`. */
  minPrice: number | null;
  maxPrice: number | null;
  beds: BedroomsFilter;
  category: CategoryFilter;
  status: StatusFilter;
  sort: SortOption;
  /** 1-based; page N shows the first N × PAGE_SIZE results ("Show more"). */
  page: number;
}

/** The fields the search reads, so it works on full records and lighter card data alike. */
export type Searchable = Pick<
  Property,
  "listingType" | "status" | "price" | "bedrooms" | "propertyType" | "category" | "sourceOrder"
> & { location: Pick<Property["location"], "displayAddress" | "town" | "postcodeDistrict"> };

export const PAGE_SIZE = 12;
const MAX_PAGE = 50;
const MAX_LOCATION_LENGTH = 80;

export const DEFAULT_FILTERS: Readonly<SearchFilters> = Object.freeze({
  type: "all",
  location: "",
  minPrice: null,
  maxPrice: null,
  beds: "any",
  category: "all",
  status: "all",
  sort: "recommended",
  page: 1,
});

export const LISTING_TYPE_OPTIONS: ReadonlyArray<{ value: ListingTypeFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "sale", label: "Buy" },
  { value: "rent", label: "Rent" },
];

export const BEDROOM_OPTIONS: ReadonlyArray<{ value: BedroomsFilter; label: string }> = [
  { value: "any", label: "Any" },
  { value: "studio", label: "Studio" },
  { value: "1", label: "1+" },
  { value: "2", label: "2+" },
  { value: "3", label: "3+" },
  { value: "4", label: "4+" },
  { value: "5", label: "5+" },
];

export const CATEGORY_OPTIONS: ReadonlyArray<{ value: CategoryFilter; label: string }> = [
  { value: "all", label: "Any type" },
  { value: "house", label: "Houses" },
  { value: "flat", label: "Flats & apartments" },
  { value: "bungalow", label: "Bungalows" },
  { value: "commercial", label: "Commercial" },
];

export const SORT_OPTIONS: ReadonlyArray<{ value: SortOption; label: string }> = [
  { value: "recommended", label: "Recommended" },
  { value: "price-desc", label: "Highest price" },
  { value: "price-asc", label: "Lowest price" },
  { value: "beds-desc", label: "Most bedrooms" },
];

export function statusOptions(type: ListingTypeFilter): ReadonlyArray<{ value: StatusFilter; label: string }> {
  return [
    { value: "all", label: "All" },
    { value: "available", label: "Available" },
    { value: "under-offer", label: type === "rent" ? "Under offer" : type === "sale" ? "Under offer & sold STC" : "Under offer & STC" },
    { value: "completed", label: type === "rent" ? "Let agreed" : type === "sale" ? "Sold" : "Sold & let agreed" },
  ];
}

/** Price steps offered in the min/max selects (any whole-pound value in the URL also works). */
export const PRICE_STEPS: Readonly<Record<ListingType, readonly number[]>> = {
  sale: [
    100_000, 150_000, 200_000, 250_000, 300_000, 350_000, 400_000, 450_000, 500_000, 600_000,
    700_000, 800_000, 900_000, 1_000_000, 1_250_000, 1_500_000, 2_000_000,
  ],
  rent: [500, 750, 1_000, 1_250, 1_500, 1_750, 2_000, 2_250, 2_500, 2_750, 3_000, 3_500, 4_000, 5_000],
};

const STATUS_GROUP: Record<PropertyStatus, Exclude<StatusFilter, "all">> = {
  "for-sale": "available",
  "to-rent": "available",
  "under-offer": "under-offer",
  "sold-stc": "under-offer",
  sold: "completed",
  "let-agreed": "completed",
};

const STATUS_RANK: Record<Exclude<StatusFilter, "all">, number> = { available: 0, "under-offer": 1, completed: 2 };

export function statusGroup(status: PropertyStatus): Exclude<StatusFilter, "all"> {
  return STATUS_GROUP[status];
}

export function isAvailable(status: PropertyStatus): boolean {
  return STATUS_GROUP[status] === "available";
}

export function isStudio(p: Pick<Property, "propertyType">): boolean {
  return /\bstudio\b/i.test(p.propertyType);
}

/* ------------------------------------------------------------------------------------------------
 * URL parameters
 * ---------------------------------------------------------------------------------------------- */

type ParamValue = string | string[] | undefined | null;
export type SearchParamsInput = Record<string, ParamValue> | URLSearchParams;

function first(value: ParamValue): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value ?? undefined;
}

function read(input: SearchParamsInput, key: string): string | undefined {
  const raw = input instanceof URLSearchParams ? input.get(key) : first(input[key]);
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

function oneOf<T extends string>(value: string | undefined, allowed: readonly T[], fallback: T): T {
  const v = value?.toLowerCase();
  return v && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
}

/** Whole pounds from "450000", "450,000", "£450,000" or "450k"; anything else is ignored. */
export function parsePriceParam(value: string | undefined): number | null {
  if (!value) return null;
  const compact = value.replace(/[£,\s]/g, "").toLowerCase();
  const match = /^(\d+(?:\.\d+)?)(k|m)?$/.exec(compact);
  if (!match) return null;
  const multiplier = match[2] === "m" ? 1_000_000 : match[2] === "k" ? 1_000 : 1;
  const amount = Math.round(Number(match[1]) * multiplier);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}

export function parseSearchParams(input: SearchParamsInput): SearchFilters {
  const type = oneOf(read(input, "type"), ["all", "sale", "rent"] as const, "all");
  let minPrice = parsePriceParam(read(input, "minPrice"));
  let maxPrice = parsePriceParam(read(input, "maxPrice"));
  if (type === "all") {
    // Sale prices and monthly rents are not comparable, so a price range needs Buy or Rent.
    minPrice = null;
    maxPrice = null;
  } else if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }
  const pageNumber = Number.parseInt(read(input, "page") ?? "1", 10);
  return {
    type,
    location: (read(input, "location") ?? "").replace(/\s+/g, " ").slice(0, MAX_LOCATION_LENGTH),
    minPrice,
    maxPrice,
    beds: oneOf(read(input, "beds"), ["any", "studio", "1", "2", "3", "4", "5"] as const, "any"),
    category: oneOf(read(input, "category"), ["all", "house", "flat", "bungalow", "commercial", "other"] as const, "all"),
    status: oneOf(read(input, "status"), ["all", "available", "under-offer", "completed"] as const, "all"),
    sort: oneOf(read(input, "sort"), ["recommended", "price-desc", "price-asc", "beds-desc"] as const, "recommended"),
    page: Number.isFinite(pageNumber) ? Math.min(Math.max(pageNumber, 1), MAX_PAGE) : 1,
  };
}

/** Query string for a set of filters. Defaults are left out so URLs stay short and canonical. */
export function serializeFilters(filters: Partial<SearchFilters>): URLSearchParams {
  const f = { ...DEFAULT_FILTERS, ...filters };
  const params = new URLSearchParams();
  if (f.type !== "all") params.set("type", f.type);
  if (f.location.trim()) params.set("location", f.location.trim());
  if (f.type !== "all" && f.minPrice !== null) params.set("minPrice", String(f.minPrice));
  if (f.type !== "all" && f.maxPrice !== null) params.set("maxPrice", String(f.maxPrice));
  if (f.beds !== "any") params.set("beds", f.beds);
  if (f.category !== "all") params.set("category", f.category);
  if (f.status !== "all") params.set("status", f.status);
  if (f.sort !== "recommended") params.set("sort", f.sort);
  if (f.page > 1) params.set("page", String(f.page));
  return params;
}

export function searchHref(filters: Partial<SearchFilters>, pathname = "/properties"): string {
  const query = serializeFilters(filters).toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function countActiveFilters(f: SearchFilters): number {
  return [
    f.location.trim() !== "",
    f.minPrice !== null,
    f.maxPrice !== null,
    f.beds !== "any",
    f.category !== "all",
    f.status !== "all",
  ].filter(Boolean).length;
}

/* ------------------------------------------------------------------------------------------------
 * Matching
 * ---------------------------------------------------------------------------------------------- */

function normalise(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const FULL_POSTCODE = /^([a-z]{1,2}\d[a-z\d]?) ?\d[a-z]{2}$/;

/**
 * Comma-separated phrases; every phrase must appear at the start of a word in the
 * listing's address, town or postcode district. "Harrow" finds Harrow, North Harrow
 * and Harrow Weald; "HA3" or a full postcode such as "HA3 5DQ" finds that district.
 */
export function matchesLocation(p: Pick<Searchable, "location">, query: string): boolean {
  const phrases = query
    .split(",")
    .map((phrase) => normalise(phrase))
    .filter(Boolean)
    .map((phrase) => FULL_POSTCODE.exec(phrase.replace(/\s+/g, " "))?.[1] ?? phrase);
  if (phrases.length === 0) return true;
  const { displayAddress, town, postcodeDistrict } = p.location;
  const haystack = ` ${normalise([displayAddress, town, postcodeDistrict].filter(Boolean).join(" "))} `;
  return phrases.every((phrase) => haystack.includes(` ${phrase}`));
}

function matchesPrice(p: Pick<Searchable, "price">, min: number | null, max: number | null): boolean {
  if (min === null && max === null) return true;
  // No published price: never a confirmed match for a price filter.
  if (p.price === null) return false;
  if (min !== null && p.price < min) return false;
  if (max !== null && p.price > max) return false;
  return true;
}

function matchesBedrooms(p: Pick<Searchable, "bedrooms" | "propertyType">, beds: BedroomsFilter): boolean {
  if (beds === "any") return true;
  if (beds === "studio") return isStudio(p) || p.bedrooms === 0;
  // No published bedroom count: never a confirmed match for "N+ bedrooms".
  if (p.bedrooms === null) return false;
  return p.bedrooms >= Number(beds);
}

export function filterProperties<T extends Searchable>(list: readonly T[], f: SearchFilters): T[] {
  return list.filter(
    (p) =>
      (f.type === "all" || p.listingType === f.type) &&
      (f.category === "all" || p.category === f.category) &&
      (f.status === "all" || STATUS_GROUP[p.status] === f.status) &&
      matchesLocation(p, f.location) &&
      matchesBedrooms(p, f.beds) &&
      matchesPrice(p, f.type === "all" ? null : f.minPrice, f.type === "all" ? null : f.maxPrice),
  );
}

/* ------------------------------------------------------------------------------------------------
 * Sorting
 * ---------------------------------------------------------------------------------------------- */

/** Compare nullable numbers, always placing `null` last whatever the direction. */
function compareNullable(a: number | null, b: number | null, direction: 1 | -1): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return (a - b) * direction;
}

function recommended(a: Searchable, b: Searchable): number {
  return (
    STATUS_RANK[STATUS_GROUP[a.status]] - STATUS_RANK[STATUS_GROUP[b.status]] ||
    a.sourceOrder - b.sourceOrder ||
    // Interleave sales and lettings that share a position in the agent's own order.
    (a.listingType === b.listingType ? 0 : a.listingType === "sale" ? -1 : 1)
  );
}

export function sortProperties<T extends Searchable>(list: readonly T[], sort: SortOption): T[] {
  const sorted = [...list];
  switch (sort) {
    case "price-desc":
    case "price-asc": {
      const direction = sort === "price-desc" ? -1 : 1;
      // Sale prices and monthly rents are different scales: keep each type together.
      sorted.sort(
        (a, b) =>
          (a.listingType === b.listingType ? 0 : a.listingType === "sale" ? -1 : 1) ||
          compareNullable(a.price, b.price, direction) ||
          recommended(a, b),
      );
      break;
    }
    case "beds-desc":
      sorted.sort((a, b) => compareNullable(a.bedrooms, b.bedrooms, -1) || recommended(a, b));
      break;
    default:
      sorted.sort(recommended);
  }
  return sorted;
}

/* ------------------------------------------------------------------------------------------------
 * Search
 * ---------------------------------------------------------------------------------------------- */

export interface SearchResult<T> {
  /** Results to show: the first `page × PAGE_SIZE` matches. */
  items: T[];
  /** Every match, not just those shown. */
  total: number;
  hasMore: boolean;
  /** Listings that match everything else but were left out because they publish no price. */
  excludedForMissingPrice: number;
  /** Listings that match everything else but were left out because they publish no bedroom count. */
  excludedForMissingBedrooms: number;
  filters: SearchFilters;
}

export function searchProperties<T extends Searchable>(list: readonly T[], filters: SearchFilters): SearchResult<T> {
  const matches = sortProperties(filterProperties(list, filters), filters.sort);
  const priceActive = filters.type !== "all" && (filters.minPrice !== null || filters.maxPrice !== null);
  const bedsActive = filters.beds !== "any" && filters.beds !== "studio";

  const excludedForMissingPrice = priceActive
    ? filterProperties(list, { ...filters, minPrice: null, maxPrice: null }).filter((p) => p.price === null).length
    : 0;
  const excludedForMissingBedrooms = bedsActive
    ? filterProperties(list, { ...filters, beds: "any" }).filter((p) => p.bedrooms === null && !isStudio(p)).length
    : 0;

  const shown = Math.min(filters.page * PAGE_SIZE, matches.length);
  return {
    items: matches.slice(0, shown),
    total: matches.length,
    hasMore: shown < matches.length,
    excludedForMissingPrice,
    excludedForMissingBedrooms,
    filters,
  };
}
