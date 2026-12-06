/**
 * Import every sales and lettings listing from majorestate.com.
 *
 *   npm run import:listings                 fetch fresh pages, process new media
 *   npm run import:listings -- --offline    rebuild from the local cache only
 *   npm run import:media                    reuse cached pages, (re)process media
 *   npm run import:listings -- --refresh-media   download every photo again
 *
 * See docs/LISTINGS.md for the full update process.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { datasetSchema } from "../../src/lib/property-schema";
import type { ListingType, Property } from "../../src/types/property";
import { MAX_PAGES, PAGE_SIZE_ALL, PAGE_SIZE_PAGED, SEARCHES, SOURCE_BASE, paths } from "./config";
import { getPage, type CacheOptions } from "./http";
import { processListingMedia, removeOrphanFolders } from "./media";
import { assertParsed, detailLinks, parseCards, parseDetail, type RawCard } from "./parse";
import { toDraft, type DraftProperty } from "./transform";

const args = new Set(process.argv.slice(2));
const offline = args.has("--offline");
const pagesFromCache = offline || args.has("--media-only");
const pageOpts: CacheOptions = { useCache: pagesFromCache, offline };
const mediaOpts: CacheOptions = { useCache: !args.has("--refresh-media"), offline };

const htmlCache = (...parts: string[]) => path.join(paths.cache, "html", ...parts);

/** `importedAt` from the last report, if there is one. */
async function previousImportDate(): Promise<string | null> {
  try {
    const report = JSON.parse(await readFile(paths.report, "utf8")) as { importedAt?: unknown };
    return typeof report.importedAt === "string" ? report.importedAt : null;
  } catch {
    return null;
  }
}
const log = (...m: unknown[]) => console.log("[import]", ...m);

async function collectCards(kind: ListingType, instruction: string, warnings: string[]): Promise<RawCard[]> {
  const query = `instruction_type=${instruction}&showstc=on&showsold=on`;
  const allHtml = await getPage(`${SOURCE_BASE}/search/?${query}&n=${PAGE_SIZE_ALL}`, htmlCache("search", `${instruction}-all.html`), pageOpts);
  const cards = parseCards(allHtml);
  const allLinks = detailLinks(allHtml);
  if (allLinks.length >= PAGE_SIZE_ALL) warnings.push(`${instruction}: ${allLinks.length} results on one page; relying on pagination`);

  // Cross-check against the paginated view so nothing is silently missed.
  const paged: RawCard[] = [];
  for (let p = 1; p <= MAX_PAGES; p++) {
    const html = await getPage(`${SOURCE_BASE}/search/${p}.html?${query}&n=${PAGE_SIZE_PAGED}`, htmlCache("search", `${instruction}-page${p}.html`), pageOpts);
    const pageCards = parseCards(html);
    const fresh = pageCards.filter((c) => !paged.some((x) => x.id === c.id));
    if (!fresh.length) break;
    paged.push(...fresh);
  }
  const missing = paged.filter((c) => !cards.some((x) => x.id === c.id));
  if (missing.length) {
    warnings.push(`${instruction}: ${missing.length} listing(s) only found via pagination: ${missing.map((m) => m.id).join(", ")}`);
    cards.push(...missing.map((m, i) => ({ ...m, order: cards.length + i })));
  }
  log(`${kind}: ${cards.length} listings (single-page view ${allLinks.length}, paginated ${paged.length})`);
  return cards;
}

async function main() {
  const started = Date.now();
  const warnings: string[] = [];
  const drafts: DraftProperty[] = [];
  const seen = new Set<string>();

  for (const { kind, instruction } of SEARCHES) {
    const cards = await collectCards(kind, instruction, warnings);
    for (const card of cards) {
      if (seen.has(card.id)) {
        warnings.push(`duplicate listing ${card.id} skipped`);
        continue;
      }
      seen.add(card.id);
      const html = await getPage(SOURCE_BASE + card.href, htmlCache("details", `${card.id}.html`), pageOpts);
      const raw = parseDetail(html, card.id);
      assertParsed(raw);
      if (!raw.coords) warnings.push(`${raw.id}: no map position published`);
      drafts.push(toDraft(raw, card, kind, card.order));
    }
  }
  log(`parsed ${drafts.length} listings; processing media…`);

  const properties: Property[] = [];
  let done = 0;
  for (const d of drafts) {
    const media = await processListingMedia(
      {
        id: d.raw.id,
        imageIndexes: d.raw.imageIndexes,
        floorplans: d.raw.floorplans,
        epc: d.raw.epc,
        altBase: `${d.fields.title}, ${d.fields.location.displayAddress}`,
      },
      mediaOpts,
      warnings,
    );
    properties.push({
      ...d.fields,
      images: media.images,
      shareImage: media.shareImage,
      floorplans: media.floorplans,
      epc: media.epcImage || media.epcExternalUrl ? { image: media.epcImage, externalUrl: media.epcExternalUrl } : null,
    });
    if (++done % 10 === 0) log(`media ${done}/${drafts.length}`);
  }

  const dataset = datasetSchema.parse(properties);
  const removed = await removeOrphanFolders(dataset.map((p) => p.id));

  await mkdir(path.dirname(paths.dataset), { recursive: true });
  await writeFile(paths.dataset, `${JSON.stringify(dataset, null, 2)}\n`, "utf8");
  await writeFile(paths.slugs, `${JSON.stringify(dataset.map((p) => p.slug), null, 2)}\n`, "utf8");

  const count = (pred: (p: Property) => boolean) => dataset.filter(pred).length;
  const report = {
    // When pages come from the cache (--offline, --media-only), the listings were last fetched at the previous import.
    importedAt: (pagesFromCache && (await previousImportDate())) || new Date().toISOString(),
    source: SOURCE_BASE,
    totals: {
      listings: dataset.length,
      sale: count((p) => p.listingType === "sale"),
      rent: count((p) => p.listingType === "rent"),
      photos: dataset.reduce((n, p) => n + p.images.length, 0),
      floorplans: dataset.reduce((n, p) => n + p.floorplans.length, 0),
      epcImages: count((p) => !!p.epc?.image),
      epcExternalLinks: count((p) => !!p.epc?.externalUrl),
    },
    byStatusLabel: Object.fromEntries(
      [...new Set(dataset.map((p) => `${p.listingType}: ${p.statusLabel}`))].sort().map((k) => [k, count((p) => `${p.listingType}: ${p.statusLabel}` === k)]),
    ),
    removedMediaFolders: removed,
    warnings,
  };
  await writeFile(paths.report, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  log(`wrote ${dataset.length} listings to ${path.relative(paths.root, paths.dataset)} in ${((Date.now() - started) / 1000).toFixed(0)}s`);
  if (warnings.length) log(`${warnings.length} warning(s):\n  - ${warnings.join("\n  - ")}`);
}

main().catch((error) => {
  console.error("[import] failed:", error);
  process.exitCode = 1;
});
