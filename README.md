# Major Estates website

A new website for **Major Estates**, the independent estate and letting agent at 77 High Street, Wealdstone, Harrow HA3 5DQ (Major Estates Harrow Limited, company 08980231).

The brief called the business "Majour Estates". Every source we found (the agent's own site, its documents, Companies House and the supplied logo) spells it **Major Estates**, so that is the name used throughout.

Built with Next.js 16 (App Router, Cache Components, Turbopack), React 19, TypeScript, Tailwind CSS 4, Framer Motion, GSAP ScrollTrigger and Lucide icons. It is designed to deploy on Vercel.

## What's in it

- **Home:** full-screen hero film, editorial sections with scroll-linked motion, featured homes and client reviews.
- **Property search** (`/properties`): buy or rent, location, price range, bedrooms, property type, availability and sort. All of these live in the URL, so a search can be shared and reloaded. Listings without a price or bedroom count are never counted as matching a price or bedroom filter; the page says how many were left out.
- **Listing pages** (`/properties/<address>-<id>`), one per imported listing, each working as a brochure:
  - photo gallery with a full-screen viewer, floorplans and the EPC (or a link to it);
  - facts, features, location map and print layout;
  - share buttons, related homes and an enquiry form.
- **About, Services, Contact, Valuation, Fees, Privacy, Terms, Credits** and a custom 404 page.
- **Enquiry forms** that only ever say "sent" when a configured service accepted the message (see [docs/ENQUIRIES.md](docs/ENQUIRIES.md)).
- **SEO:**
  - titles, descriptions and canonical URLs, plus Open Graph and Twitter cards with share images;
  - JSON-LD for the agent, each listing and breadcrumbs;
  - `sitemap.xml` (including listing photos), `robots.txt` and a web manifest.

All listings, prices, company facts, documents and reviews come from the agent's current website (majorestate.com) and the documents it publishes. Nothing is invented. Where its pages disagree, the more conservative figure is used. [docs/CONTENT.md](docs/CONTENT.md) lists what the agent should check before launch.

## Getting started

Requires Node.js 22 and npm.

```bash
npm install
npm run dev          # http://localhost:3000
```

No environment variables are needed for local development. Without them, the forms show a notice that online enquiries aren't switched on yet, and the site is marked `noindex`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no output |
| `npm test` | Unit tests (search rules, URL handling, site settings, media files, listing slugs) |
| `npm run test:e2e` | Playwright end-to-end tests. Builds the site, then starts it on port 3100, a development server on port 3200 and a webhook stand-in on port 4010. |
| `npm run import:listings` | Re-import every listing from majorestate.com (see [docs/LISTINGS.md](docs/LISTINGS.md)) |
| `npm run import:media` | Re-process listing media from the import cache |
| `npm run build:stock` | Rebuild the stock photography variants from `scripts/media/stock-sources.json` |
| `npx tsx scripts/media/build-share-image.ts` | Rebuild the default social share image (`public/og/major-estates.jpg`) |
| `npx tsx scripts/media/build-icons.ts` | Rebuild the app icons in `public/icons/` from `src/app/icon.svg` |
| `scripts/media/build-hero-reel.sh <clips> <out>` | Rebuild the hero film from its four Mixkit source clips, named as in the script's header (needs ffmpeg and bc) |

## Environment variables

All are optional and server-side only; none is ever sent to the browser except `NEXT_PUBLIC_SITE_URL`.

- Set them in the Vercel project settings, never in a committed file (`.env*` is git-ignored).
- Redeploy after changing them: listing pages are prebuilt, and they read these values at build time.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | **The launch switch.** The site's public address, e.g. `https://www.majorestate.com`. It is used for canonical URLs, the sitemap and share images. Search engines may index the site only when this is set **and** the deployment is a production deployment. Previews are always `noindex`. |
| `RESEND_API_KEY`, `ENQUIRY_FROM`, `ENQUIRY_TO`, `ENQUIRY_TO_SALES`, `ENQUIRY_TO_LETTINGS`, `ENQUIRY_TO_MORTGAGES` | Email delivery of enquiries via Resend |
| `ENQUIRY_WEBHOOK_URL`, `ENQUIRY_WEBHOOK_SECRET` | Delivery of enquiries to a CRM or automation webhook, signed with HMAC-SHA256 |

See [docs/ENQUIRIES.md](docs/ENQUIRIES.md) for the details of each.

## Project layout

```
src/app/            routes, metadata, sitemap, robots, manifest
src/components/     UI by area (home, property, search, forms, layout, motion, ...)
src/content/        page copy taken from the agent's site (about, services, fees, legal, reviews, credits)
src/data/           imported listings (generated), listing slugs, data access
src/lib/            search rules, formatting, metadata, structured data, enquiry handling, site facts
src/proxy.ts        answers unknown listing addresses with a 404 before rendering
scripts/import/     listing import from majorestate.com
scripts/media/      stock photos, hero film, share image and icons
e2e/                Playwright tests
public/             listing media, stock photos, hero film, documents, icons
```

Company facts (phone, address, emails, opening hours, registration numbers, memberships) are all in [`src/lib/site.ts`](src/lib/site.ts).

## Media and caching

- **Listing photos:**
  - published as 800 px and 1,600 px WebP files by the import;
  - served by a small custom image loader instead of on-the-fly resizing;
  - cached by browsers for a day, then refreshed in the background.
- **Hero film and poster:**
  - named with a version (`hero-reel-v1-…`) and cached for a year;
  - publish a new cut under a new name (`v2`) rather than replacing the files;
  - the film is skipped for visitors who ask for reduced motion, save data or are on a slow connection; they get the still poster.
- **Stock photography and video** are free-licence (Unsplash, Mixkit), credited on `/credits` and in `src/content/credits.ts`.

## Testing

- `npm test` runs the unit tests with Node's built-in test runner.
- `npm run test:e2e` runs the Playwright suite on desktop and mobile:
  - every listing page;
  - 404s;
  - the search filters, checked against the search rules;
  - the forms, with and without a delivery service, including signed webhook delivery, routing, rate limiting, failure handling and the spam trap;
  - navigation and the photo viewer;
  - axe WCAG 2.2 AA checks on every kind of page.

Automated accessibility checks catch most problems, but not all. Test with a screen reader before launch.

## Deploying

The project deploys to Vercel as a standard Next.js app with no extra configuration. Each pushed branch gets a preview deployment, which is always `noindex`.

To launch on the real domain:

1. Review [docs/CONTENT.md](docs/CONTENT.md) with the agent.
2. Set up enquiry delivery ([docs/ENQUIRIES.md](docs/ENQUIRIES.md)) and send a test enquiry from the preview.
3. Set `NEXT_PUBLIC_SITE_URL` for Production and redeploy.
4. Point the domain at Vercel. This needs the domain owner's approval, as do any DNS changes.
5. Submit `https://<domain>/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
6. Set up redirects from the old site's addresses (for example `/property-details/...` and `/search/...`) once the old URL list is confirmed.
