# Content: sources and what to check before launch

All the words, figures and documents on this site come from the agent's current website (majorestate.com) and the documents it publishes. They were retrieved on 6 December 2026, and nothing was invented. Where the old site contradicts itself or looks out of date, the choice made here is listed below, so the agent can confirm or correct it before launch.

| Content | Where it lives |
| --- | --- |
| Company facts (name, address, phone, emails, hours, company and FCA numbers, memberships, social links) | `src/lib/site.ts` |
| Page copy | `src/content/` (each file names its source) |
| Privacy notice and terms of use | `src/content/legal/*.json` |
| Fee schedules, complaints procedure and Client Money Protection certificate | `public/documents/` |
| Listings | Imported; see [LISTINGS.md](LISTINGS.md) |

## Please confirm before launch

### Name and figures
- **Name.** The brief said "Majour Estates". The agent's site, documents, Companies House and the supplied logo all say **Major Estates** (Major Estates Harrow Limited, company 08980231), so that is used throughout.
- **Years of experience.** The old site gives 25, 32 and 35 years in different places. This site says **"over 30 years' experience in the property industry"**. The company itself was registered in 2014, so the figure is described as the team's experience, not the firm's age.
- **Landlords.** The old site says 400 in one place and 450 in another. This site says **"over 400"**.
- **Fees from 5%.** The About page claimed "rates starting from just 5%", but the published landlord fee schedule starts at 7% plus VAT (7%, 9% and 12% + VAT). The 5% claim is left out; the fees page follows the schedule.

### People
- No team page was invented. The only person named as staff is **Dinesh Shonchhatra**, the in-house mortgage adviser, who is identified on the old site with his FCA details.
- Mehul and Sandip appear only inside client reviews, so they are not presented as team members.
- To add a team section, supply names, roles and photos.

### Reviews
- The 14 reviews on the home page are copied word for word from the agent's testimonials page, which is headed "Google reviews". They are not re-checked against Google.
- Reviews must not be edited, and new ones should only be added from a real source.

### Legal pages
- **Privacy notice.** Its list of data processors names Fasthosts (web hosting) and Property Jungle (website management), which describes the old website. Update it for the new hosting (Vercel) and for whatever handles enquiries (Resend, a CRM). Its references to www.majorestate.com should also match the final domain.
- **Terms of use.** These are the old site's terms. They refer to www.majorestate.com and should be checked by whoever owns them.
- **Form privacy line.** Under each form: "We use your details only to respond to your enquiry. See our privacy notice." Confirm this matches how enquiries are actually used.
- **Tenant fees.** The current schedule (tenancies from 1 June 2019) is shown on lettings listings. The old site's paragraph about tenancies that existed before 2020 is out of date and is left out.
- **Tenant fees PDF.** The PDF gives the lettings email as `letting@majorestate.com`; everywhere else it is `lettings@majorestate.com`. Correct whichever is wrong.
- **Client Money Protection.** The certificate published here is the current one, valid until 31 July 2027. An expired 2020 certificate on the old site was left out. Replace the PDF when the certificate is renewed.

### Listings
- **Brochure PDFs** from the old site are not linked, because at least one is out of date: listing 2462's brochure gives £449,950, while the live price is £440,000. Every listing page has a print layout instead, built from the live details.
- **EPCs.**
  - 36 listings show the EPC graph the agent hosts.
  - 29 link out to their EPC, on tpjepc.co.uk or the government register.
  - 11 publish no EPC at all, including one home for sale and seven to let that are still available. Check those before they are marketed further.
- **Spelling.** Listing text is kept exactly as the agent wrote it, typos included. Only characters garbled by an encoding fault on the old site were repaired.
- **Share images.** Some listings' social share images are small (the smallest is 432×227), because the agent's original photos are small. Larger originals would give sharper previews.

### Other
- **Careers.** The old careers page was not reproduced, because its roles may no longer be open.
- **Map.** The office position (77 High Street, HA3 5DQ) comes from the map on the old contact page. The map on `/contact` and on listings is OpenStreetMap, so it needs no Google key. Check that it shows the right spot.
- **Social links.** Facebook, X, LinkedIn and YouTube are linked as listed on the old site. The LinkedIn link uses an old URL format (`/company-beta/…`); check that it still opens the right page.
- **Photography and film.** Photos and video of interiors, streets and London on the home page and page headers are licensed stock (Unsplash, Mixkit); they are not the agent's listings. Each is credited on `/credits` (`src/content/credits.ts`). Photography of the office and team would make the site more personal.

## Updating content

| What changes | What to do |
| --- | --- |
| Company facts | Edit `src/lib/site.ts`. The header, footer, contact page, structured data and enquiry fallbacks all read from it. |
| Fees | Edit `src/content/fees.ts` and `TENANT_FEES` in `src/content/listing-notes.ts`, and replace the PDFs in `public/documents/` |
| Legal pages | Edit the JSON in `src/content/legal/`, keeping its block structure |
| Listings | Run the import ([LISTINGS.md](LISTINGS.md)) |

After any change, run `npm run lint && npm run typecheck && npm test`, then commit. Vercel builds a preview to check before it goes live.
