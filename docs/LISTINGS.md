# Listings: import and updates

Every listing on this site is imported from the agent's current website, **majorestate.com**. Nothing is typed in by hand or made up. If the source leaves a field empty (no price, no bedroom count, no EPC), the site says so or leaves the field out. It never guesses.

The last import (6 December 2026) found **76 listings**:

| | Count |
| --- | --- |
| For sale | 31: 13 For Sale, 3 Reduced, 5 Under Offer, 2 Sold STC, 8 Sold |
| To rent | 45: 33 To Let, 1 Under Offer, 11 Let Agreed |

Between them they have 667 photos and 29 floorplans. 36 have an EPC graph hosted here, 29 link to the EPC register instead, and 11 publish no EPC.

## Updating the listings

Run this whenever the agent adds, changes or removes a listing on majorestate.com:

```bash
npm run import:listings     # fetch every listing again, and any new photos
```

Then:

1. **Read the report.** `src/data/import-report.json` has counts, counts by status, removed media folders and any `warnings`: listings found only by paging, duplicates skipped, listings without a map position. Look into every warning.
2. **Check what changed:** `git diff --stat src/data public/media`.
3. **Test:** `npm run typecheck && npm test`. The tests check:
   - every photo, floorplan, EPC and share image exists;
   - every photo has alt text;
   - the slug list matches the dataset.

   `npm run test:e2e` then opens every listing page.
4. **Commit and push.** Vercel builds a preview of the branch. Merging to the production branch updates the live site.

A listing that the agent takes off majorestate.com disappears from this site at the next import, and its old address returns the listing "not found" page with a 404 status. A listing that is sold or let agreed stays on as long as the agent keeps showing it.

### Other modes

| Command | What it does |
| --- | --- |
| `npm run import:listings` | Fetch every page fresh; download only media not already cached |
| `npm run import:listings -- --offline` | Rebuild everything from the local cache, with no network access |
| `npm run import:media` | Reuse the cached pages and process the media again (after changing image sizes, for example) |
| `npm run import:listings -- --refresh-media` | Download every photo again (if the agent replaced photos under the same name) |

## How it works

The code is in `scripts/import/`:

| File | Role |
| --- | --- |
| `run.ts` | Entry point |
| `config.ts` | Addresses, page sizes, image sizes, request delay |
| `http.ts` | Polite fetching with a cache |
| `parse.ts` | Reads the agent's HTML |
| `transform.ts` | Turns pages into listing records |
| `media.ts` | Images |

1. **Find every listing.**
   - The sales and lettings searches are read with sold, let agreed and under-offer homes included.
   - Each search is read twice: once as a single long page (100 per page), once page by page (12 per page, up to 20 pages).
   - A listing found only one way is kept and reported. A listing that appears twice is kept once, by the agent's listing number.
2. **Read each listing page:**
   - address, price or rent and its qualifier, status;
   - bedrooms, bathrooms, receptions, property type;
   - description, key features, photos, floorplans, EPC and map position.

   Text is kept as published. Characters garbled by a text-encoding fault on the source (UTF-8 read as Latin-1) are repaired; the agent's own spelling is left alone.
3. **Validate.**
   - Every record is checked against `src/lib/property-schema.ts`, and the import stops if one doesn't fit.
   - The site checks the dataset again when it builds, so a broken file can't be deployed.
4. **Publish media.** Originals are cached in `.cache/import/` (git-ignored, about 870 MB). The site gets these files in `public/media/listings/<listing number>/`:
   - `NN-sm.webp` and `NN-lg.webp`: photos, 800 and 1,600 px wide;
   - `floorplan-K-sm.webp` and `floorplan-K-lg.webp`: floorplans, 800 and 2,000 px;
   - `epc-sm.webp` and `epc-lg.webp`: the EPC graph, where the agent hosts one;
   - `share.jpg`: the first photo at 1200×630, for link previews. It is smaller where the original photo is smaller.

   Folders of listings that are no longer published are deleted.
5. **Write the outputs:**

   | File | Contents |
   | --- | --- |
   | `src/data/listings.generated.json` | The dataset the site reads |
   | `src/data/listing-slugs.generated.json` | Just the page addresses, read by `src/proxy.ts` to send unknown listing addresses to the 404 page |
   | `src/data/import-report.json` | The report |

The import waits 400 ms between page requests and fetches at most four images at a time, so it doesn't strain the agent's site.

## Page addresses

A listing's address on this site is `/properties/<street-and-town>-<listing number>`, for example `/properties/kingshill-avenue-harrow-2327`. The listing number on the end is the agent's own and never changes. If the agent edits the address, the page address changes with it.

## If the agent's website changes

The importer reads the HTML of the current majorestate.com. If that site is redesigned or moves to another platform, `parse.ts` will need updating. The import fails loudly when it can't find what it expects; it does not publish an empty or partial dataset.

When the agent moves to a CRM or portal feed (Reapit, Alto, Jupix, Rightmove's data feed and so on), replace the importer with one that reads the feed. It must produce the same records (`src/types/property.ts`); the rest of the site needs no changes.
