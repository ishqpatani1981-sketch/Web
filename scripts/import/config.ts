import path from "node:path";

/** Website the listings are imported from. */
export const SOURCE_BASE = "https://www.majorestate.com";

/** Identify the importer honestly; the source site has no public API. */
export const USER_AGENT = "Mozilla/5.0 (compatible; major-estates-site-import/1.0)";

const ROOT = process.cwd();

export const paths = {
  root: ROOT,
  /** Raw HTML and original media are cached here (git-ignored). */
  cache: path.join(ROOT, ".cache/import"),
  /** Generated dataset consumed by the website. */
  dataset: path.join(ROOT, "src/data/listings.generated.json"),
  /** Just the listing slugs, small enough for the request proxy (src/proxy.ts) to load. */
  slugs: path.join(ROOT, "src/data/listing-slugs.generated.json"),
  /** Summary of the last import (counts, warnings). */
  report: path.join(ROOT, "src/data/import-report.json"),
  /** Optimised WebP images served by the website. */
  publicMedia: path.join(ROOT, "public/media/listings"),
  /** URL prefix matching `publicMedia`. */
  publicMediaUrl: "/media/listings",
};

/** Search pages that list every sales and lettings instruction, including sold / let agreed. */
export const SEARCHES = [
  { kind: "sale" as const, instruction: "Sale" },
  { kind: "rent" as const, instruction: "Letting" },
];

export const PAGE_SIZE_ALL = 100;
export const PAGE_SIZE_PAGED = 12;
/** Upper bound on paginated pages fetched for the cross-check. */
export const MAX_PAGES = 20;

/** Polite delay between page requests (ms). */
export const REQUEST_DELAY_MS = 400;
export const MEDIA_CONCURRENCY = 4;

/** WebP variants generated for every listing photo. */
export const PHOTO_VARIANTS = [
  { suffix: "sm", width: 800, quality: 72 },
  { suffix: "lg", width: 1600, quality: 78 },
] as const;
/** Floorplans need more pixels to stay legible. */
export const FLOORPLAN_VARIANTS = [
  { suffix: "sm", width: 800, quality: 80 },
  { suffix: "lg", width: 2000, quality: 84 },
] as const;
