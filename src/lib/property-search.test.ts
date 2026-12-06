/**
 * Unit tests for the property search.  Run with `npm test`.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { Property } from "../types/property";
import {
  DEFAULT_FILTERS,
  PAGE_SIZE,
  filterProperties,
  matchesLocation,
  parsePriceParam,
  parseSearchParams,
  searchHref,
  searchProperties,
  serializeFilters,
  sortProperties,
  type Searchable,
  type SearchFilters,
} from "./property-search";

let counter = 0;
function listing(overrides: Partial<Searchable> & { address?: string; town?: string | null; district?: string | null } = {}): Searchable & { id: number } {
  const { address, town, district, ...rest } = overrides;
  return {
    id: counter++,
    listingType: "sale",
    status: "for-sale",
    price: 400_000,
    bedrooms: 3,
    propertyType: "Terraced",
    category: "house",
    sourceOrder: counter,
    location: {
      displayAddress: address ?? "Peel Road, Harrow, HA3",
      town: town === undefined ? "Harrow" : town,
      postcodeDistrict: district === undefined ? "HA3" : district,
    },
    ...rest,
  };
}

const filters = (f: Partial<SearchFilters>): SearchFilters => ({ ...DEFAULT_FILTERS, ...f });

describe("price filters", () => {
  const noPrice = listing({ price: null });
  const cheap = listing({ price: 250_000 });
  const dear = listing({ price: 900_000 });
  const all = [noPrice, cheap, dear];

  it("keeps listings without a price when no price filter is set", () => {
    assert.equal(filterProperties(all, filters({ type: "sale" })).length, 3);
  });

  it("never treats a missing price as a match for a minimum", () => {
    assert.deepEqual(filterProperties(all, filters({ type: "sale", minPrice: 100_000 })), [cheap, dear]);
  });

  it("never treats a missing price as a match for a maximum", () => {
    assert.deepEqual(filterProperties(all, filters({ type: "sale", maxPrice: 300_000 })), [cheap]);
  });

  it("includes both ends of the range", () => {
    assert.deepEqual(filterProperties(all, filters({ type: "sale", minPrice: 250_000, maxPrice: 900_000 })), [cheap, dear]);
  });

  it("reports how many listings a price filter left out for having no price", () => {
    const result = searchProperties(all, filters({ type: "sale", minPrice: 100_000 }));
    assert.equal(result.total, 2);
    assert.equal(result.excludedForMissingPrice, 1);
    assert.equal(searchProperties(all, filters({ type: "sale" })).excludedForMissingPrice, 0);
  });

  it("ignores a price range unless Buy or Rent is chosen", () => {
    const parsed = parseSearchParams({ minPrice: "500000" });
    assert.equal(parsed.minPrice, null);
    assert.equal(filterProperties(all, filters({ minPrice: 500_000 })).length, 3);
  });

  it("swaps a minimum that is above the maximum", () => {
    const parsed = parseSearchParams({ type: "sale", minPrice: "900000", maxPrice: "200000" });
    assert.equal(parsed.minPrice, 200_000);
    assert.equal(parsed.maxPrice, 900_000);
  });

  it("reads common price spellings and rejects junk", () => {
    assert.equal(parsePriceParam("450000"), 450_000);
    assert.equal(parsePriceParam("£450,000"), 450_000);
    assert.equal(parsePriceParam("450k"), 450_000);
    assert.equal(parsePriceParam("1.25m"), 1_250_000);
    assert.equal(parsePriceParam("-5"), null);
    assert.equal(parsePriceParam("0"), null);
    assert.equal(parsePriceParam("abc"), null);
    assert.equal(parsePriceParam(undefined), null);
  });
});

describe("bedroom filters", () => {
  const unknown = listing({ bedrooms: null, propertyType: "Terraced" });
  const studioUnknown = listing({ bedrooms: null, propertyType: "Studio", category: "flat" });
  const studioOne = listing({ bedrooms: 1, propertyType: "Studio", category: "flat" });
  const two = listing({ bedrooms: 2 });
  const four = listing({ bedrooms: 4 });
  const all = [unknown, studioUnknown, studioOne, two, four];

  it("excludes listings without a bedroom count from N+ searches", () => {
    assert.deepEqual(filterProperties(all, filters({ beds: "2" })), [two, four]);
  });

  it("finds studios by their published type", () => {
    assert.deepEqual(filterProperties(all, filters({ beds: "studio" })), [studioUnknown, studioOne]);
  });

  it("counts only non-studios as left out for a missing bedroom count", () => {
    assert.equal(searchProperties(all, filters({ beds: "1" })).excludedForMissingBedrooms, 1);
  });
});

describe("location search", () => {
  const northHarrow = listing({ address: "Station Road, North Harrow, HA2", town: "North Harrow", district: "HA2" });
  const wembley = listing({ address: "Harrow Road, Wembley, Middlesex, HA0", town: "Wembley", district: "HA0" });
  const pinner = listing({ address: "Homehayes House, Oakdene Close, Pinner", town: "Pinner", district: null });

  it("matches towns at the start of a word", () => {
    assert.ok(matchesLocation(northHarrow, "harrow"));
    assert.ok(matchesLocation(northHarrow, "North Harrow"));
    assert.ok(!matchesLocation(northHarrow, "arrow"));
  });

  it("matches street names as well as towns", () => {
    assert.ok(matchesLocation(wembley, "Harrow Road"));
    assert.ok(matchesLocation(pinner, "oakdene"));
  });

  it("matches a postcode district, or a full postcode by its district", () => {
    assert.ok(matchesLocation(wembley, "HA0"));
    assert.ok(matchesLocation(wembley, "ha0 1aa"));
    assert.ok(!matchesLocation(wembley, "HA3"));
  });

  it("requires every comma-separated phrase", () => {
    assert.ok(matchesLocation(wembley, "Harrow Road, Wembley"));
    assert.ok(!matchesLocation(wembley, "Harrow Road, Pinner"));
  });

  it("treats an empty query as no filter", () => {
    assert.ok(matchesLocation(pinner, "  , "));
  });
});

describe("sorting", () => {
  const sold = listing({ status: "sold", price: 800_000, sourceOrder: 0 });
  const available = listing({ status: "for-sale", price: 300_000, sourceOrder: 5 });
  const offer = listing({ status: "under-offer", price: null, sourceOrder: 1 });
  const rent = listing({ listingType: "rent", status: "to-rent", price: 1_500, sourceOrder: 2 });
  const all = [sold, available, offer, rent];

  it("shows available listings first, then the agent's own order", () => {
    assert.deepEqual(sortProperties(all, "recommended"), [rent, available, offer, sold]);
  });

  it("puts listings without a price last in both directions", () => {
    assert.deepEqual(sortProperties([offer, available, sold], "price-desc"), [sold, available, offer]);
    assert.deepEqual(sortProperties([offer, available, sold], "price-asc"), [available, sold, offer]);
  });

  it("keeps sale prices and monthly rents apart", () => {
    assert.deepEqual(sortProperties(all, "price-asc"), [available, sold, offer, rent]);
  });

  it("puts unknown bedroom counts last", () => {
    const unknown = listing({ bedrooms: null });
    const five = listing({ bedrooms: 5 });
    assert.deepEqual(sortProperties([unknown, available, five], "beds-desc"), [five, available, unknown]);
  });
});

describe("url parameters", () => {
  it("falls back to defaults for unknown values", () => {
    assert.deepEqual(
      parseSearchParams({ type: "lease", beds: "9", category: "castle", status: "x", sort: "y", page: "-4" }),
      DEFAULT_FILTERS,
    );
  });

  it("round-trips through the query string and omits defaults", () => {
    const f = filters({ type: "rent", location: "Wembley", minPrice: 1_000, maxPrice: 2_000, beds: "2", category: "flat", status: "available", sort: "price-asc", page: 2 });
    assert.deepEqual(parseSearchParams(serializeFilters(f)), f);
    assert.equal(serializeFilters(DEFAULT_FILTERS).toString(), "");
    assert.equal(searchHref({ type: "sale" }), "/properties?type=sale");
  });

  it("caps the page number", () => {
    assert.equal(parseSearchParams({ page: "100000" }).page, 50);
    assert.equal(parseSearchParams({ page: ["3", "4"] }).page, 3);
  });
});

describe("pagination", () => {
  const many = Array.from({ length: 30 }, () => listing());
  it("shows PAGE_SIZE results per page and reports more", () => {
    const one = searchProperties(many, filters({}));
    assert.equal(one.items.length, PAGE_SIZE);
    assert.equal(one.total, 30);
    assert.ok(one.hasMore);
    const three = searchProperties(many, filters({ page: 3 }));
    assert.equal(three.items.length, 30);
    assert.ok(!three.hasMore);
  });
});

describe("imported listings", () => {
  const data = JSON.parse(
    readFileSync(path.join(process.cwd(), "src/data/listings.generated.json"), "utf8"),
  ) as Property[];

  it("returns every listing when no filter is set", () => {
    const result = searchProperties(data, filters({ page: 50 }));
    assert.equal(result.total, data.length);
    assert.equal(new Set(result.items.map((p) => p.id)).size, data.length);
  });

  it("splits into sales and lettings with nothing lost", () => {
    const sale = filterProperties(data, filters({ type: "sale" })).length;
    const rent = filterProperties(data, filters({ type: "rent" })).length;
    assert.equal(sale + rent, data.length);
  });

  it("finds each listing by its own published address", () => {
    for (const p of data) {
      assert.ok(matchesLocation(p, p.location.displayAddress), p.id);
    }
  });

  it("only returns priced listings inside the range", () => {
    for (const p of filterProperties(data, filters({ type: "sale", minPrice: 300_000, maxPrice: 500_000 }))) {
      assert.ok(p.price !== null && p.price >= 300_000 && p.price <= 500_000, p.id);
    }
  });
});
