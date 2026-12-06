import { ArrowUpRight, Gavel, Phone } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { PropertyEnquiryForm } from "@/components/forms/property-enquiry-form";
import { RiseText } from "@/components/motion/rise-text";
import { SectionReveal } from "@/components/motion/section-reveal";
import { Stagger } from "@/components/motion/reveal";
import { OpenGalleryButton, PropertyGallery } from "@/components/property/gallery";
import { LocationMap } from "@/components/property/location-map";
import { MobileEnquiryBar } from "@/components/property/mobile-enquiry-bar";
import { Price } from "@/components/property/price";
import { PropertyCard } from "@/components/property/property-card";
import { ShareActions } from "@/components/property/share-actions";
import { StatusBadge } from "@/components/property/status-badge";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonAnchor, TextLink } from "@/components/ui/button";
import { LETTINGS_DISCLAIMER, SALES_DISCLAIMER, SALES_MORTGAGE_NOTE } from "@/content/listing-notes";
import { MISSING_LISTING_SLUG } from "@/data/listing-slugs";
import { getPropertyBySlug, getPropertySlugs, getRelatedProperties, toCardData } from "@/data/properties";
import { isDeliveryConfigured } from "@/lib/enquiry/deliver";
import { listingTypeLabel } from "@/lib/format";
import { clip, pageMetadata } from "@/lib/metadata";
import { isStudio, statusGroup } from "@/lib/property-search";
import { absoluteUrl, contact } from "@/lib/site";
import { breadcrumbJsonLd, listingJsonLd } from "@/lib/structured-data";
import type { DescriptionBlock } from "@/types/property";

export function generateStaticParams() {
  // The extra slug is prerendered as the listing "not found" page (404). The proxy
  // (src/proxy.ts) answers the address of any home that is not listed with it.
  return [...getPropertySlugs(), MISSING_LISTING_SLUG].map((slug) => ({ slug }));
}

/** Size of the "-lg" variant the image loader serves for a photo (never upscaled). */
export async function generateMetadata({ params }: PageProps<"/properties/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getPropertyBySlug(slug);
  // The not-found page (not-found.tsx) sets its own title.
  if (!p) notFound();
  const title = `${p.title}, ${p.location.displayAddress}`;
  const price = `${p.priceQualifier ? `${p.priceQualifier} ` : ""}${p.priceLabel}`;
  const { src, width, height } = p.shareImage;
  return pageMetadata({
    title,
    description: clip(`${price}. ${p.summary}`, 200),
    path: `/properties/${p.slug}`,
    shareTitle: title,
    // The listing's first photo, as a JPEG cropped for link previews (built by the import).
    images: [{ url: src, width, height, alt: p.images[0].alt }],
  });
}

function Description({ blocks }: { blocks: DescriptionBlock[] }) {
  return (
    <div className="prose-estate">
      {blocks.map((block, i) =>
        block.type === "heading" ? (
          <h3 key={i}>{block.text}</h3>
        ) : block.type === "list" ? (
          <ul key={i}>
            {block.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{block.text}</p>
        ),
      )}
    </div>
  );
}

function SectionHeading({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className="text-display-sm text-ink">
      {children}
    </h2>
  );
}

/**
 * Every listing is prerendered from generateStaticParams, so its whole page is in the static
 * HTML and the gallery paints with the first frame of a direct visit (most visitors arrive
 * from a portal, a search engine or a shared link). There is deliberately no Suspense
 * boundary here: React holds a large streamed boundary back for about 300 ms before
 * revealing it, which showed a skeleton first and delayed the main photo. A navigation
 * into a listing therefore waits for its static payload instead of showing a skeleton.
 */
export const instant = false;

export default async function PropertyPage({ params }: PageProps<"/properties/[slug]">) {
  const { slug } = await params;
  const property = getPropertyBySlug(slug);
  if (!property) notFound();

  const isSale = property.listingType === "sale";
  const group = statusGroup(property.status);
  const related = getRelatedProperties(property, 3).map((p) => toCardData(p));
  const path = `/properties/${property.slug}`;
  const teamEmail = isSale ? contact.emails.sales : contact.emails.lettings;
  const deliveryReady = isDeliveryConfigured(isSale ? "sales" : "lettings");
  const address = property.location.displayAddress;
  const studio = isStudio(property);
  const listLabel = isSale ? "For sale" : "To rent";

  const cta =
    group === "completed"
      ? { label: "Ask about similar homes", heading: "Looking for something similar?", request: "question" as const }
      : group === "available"
        ? { label: "Request a viewing", heading: "Arrange a viewing", request: "viewing" as const }
        : { label: "Enquire about this home", heading: "Enquire about this home", request: "viewing" as const };

  const facts: Array<{ label: string; value: string }> = [];
  if (studio) facts.push({ label: "Bedrooms", value: "Studio" });
  else if (property.bedrooms !== null && property.bedrooms > 0) facts.push({ label: "Bedrooms", value: String(property.bedrooms) });
  if (property.bathrooms) facts.push({ label: "Bathrooms", value: String(property.bathrooms) });
  if (property.receptions) facts.push({ label: property.receptions === 1 ? "Reception" : "Receptions", value: String(property.receptions) });
  facts.push({ label: "Property type", value: property.propertyType });
  if (isSale && property.tenure) facts.push({ label: "Tenure", value: property.tenure });

  const completedNote =
    group === "completed"
      ? isSale
        ? "This home has been sold. It stays here as a record of the agent’s recent sales."
        : "This home has been let. It stays here as a record of the agent’s recent lettings."
      : null;

  return (
    <>
      <article aria-labelledby="property-title">
        <div className="container-page pt-[calc(var(--header-h)+1.25rem)] sm:pt-[calc(var(--header-h)+1.75rem)]">
          <Breadcrumbs
            className="mb-5"
            items={[
              { label: "Home", href: "/" },
              { label: listLabel, href: `/properties?type=${property.listingType}` },
              { label: address },
            ]}
          />
          <PropertyGallery photos={property.images} floorplans={property.floorplans} label={address} />
        </div>

        <div className="container-page grid gap-14 pt-10 pb-20 sm:pt-12 lg:grid-cols-12 lg:gap-16 lg:pt-16 lg:pb-28">
          <div className="min-w-0 lg:col-span-8">
            <p className="eyebrow animate-fade-up text-plum-600">
              {listingTypeLabel(property.listingType)} <span aria-hidden="true">·</span> {property.propertyType}
            </p>
            <RiseText as="h1" id="property-title" text={address} className="text-display-md mt-4 text-ink" delay={0.05} stagger={0.045} />
            <p className="animate-fade-up mt-4 text-[1.0625rem] text-ink-soft [animation-delay:0.3s]">{property.title}</p>

            {/* Price for phones and tablets; the sidebar shows it on large screens. */}
            <div className="mt-8 flex flex-wrap items-end gap-x-6 gap-y-3 lg:hidden">
              <Price label={property.priceLabel} qualifier={property.priceQualifier} amountClassName="text-[2.25rem]" />
              <StatusBadge property={property} always className="mb-1" />
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-7 border-y border-line py-7 sm:grid-cols-3 xl:grid-cols-5">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="eyebrow text-ink-faint">{fact.label}</dt>
                  <dd className="font-display tabular mt-2 text-[1.625rem] leading-tight text-ink">{fact.value}</dd>
                </div>
              ))}
            </dl>

            {completedNote ? (
              <p className="mt-8 rounded-[4px] border border-line bg-sand/60 px-5 py-4 text-[0.9375rem] text-ink-soft">{completedNote}</p>
            ) : null}

            {property.saleMethod ? (
              <div className="mt-8 flex gap-4 rounded-[4px] border border-plum-200 bg-plum-50 px-5 py-5 text-plum-900">
                <Gavel aria-hidden="true" className="mt-0.5 h-5 w-5 flex-none text-plum-600" strokeWidth={1.5} />
                <div className="text-[0.9375rem] leading-relaxed">
                  <p className="font-semibold">Sale method: {property.saleMethod}</p>
                  <p className="mt-1 text-plum-900/80">
                    {property.priceQualifier ? `The price shown is the ${property.priceQualifier.toLowerCase()}. ` : null}
                    Terms and conditions apply; please ask the sales team for details.
                  </p>
                </div>
              </div>
            ) : null}

            <SectionReveal className="mt-14 lg:mt-20">
              <section aria-labelledby="about-heading">
                <SectionHeading id="about-heading">About this home</SectionHeading>
                <div className="mt-6">
                  <Description blocks={property.description} />
                </div>
              </section>
            </SectionReveal>

            {property.features.length > 0 ? (
              <section aria-labelledby="features-heading" className="mt-14 lg:mt-20">
                <SectionReveal>
                  <SectionHeading id="features-heading">Features</SectionHeading>
                </SectionReveal>
                <Stagger
                  as="ul"
                  itemAs="li"
                  stagger={0.05}
                  y={14}
                  className="mt-6 grid gap-x-10 sm:grid-cols-2"
                  itemClassName="flex items-baseline gap-3.5 border-b border-line py-3.5 text-[0.9375rem] text-ink"
                >
                  {property.features.map((feature) => (
                    <Fragment key={feature}>
                      <span aria-hidden="true" className="relative -top-1 h-px w-4 flex-none bg-plum-500" />
                      <span>{feature}</span>
                    </Fragment>
                  ))}
                </Stagger>
              </section>
            ) : null}

            {property.floorplans.length > 0 ? (
              <SectionReveal className="mt-14 lg:mt-20">
                <section aria-labelledby="floorplan-heading">
                  <div className="flex items-end justify-between gap-6">
                    <SectionHeading id="floorplan-heading">Floorplan</SectionHeading>
                    <p className="text-[0.8125rem] text-ink-faint">For guidance only; measurements are approximate.</p>
                  </div>
                  {property.floorplans.map((plan, i) => (
                    <OpenGalleryButton
                      key={plan.src}
                      index={property.images.length + i}
                      label="Open the floorplan in full screen"
                      className="group/plan mt-6 block w-full rounded-[2px] border border-line bg-white p-4 sm:p-8"
                    >
                      <Image
                        src={plan.src}
                        alt={plan.alt}
                        width={plan.width}
                        height={plan.height}
                        sizes="(min-width: 1024px) 60vw, 92vw"
                        className="mx-auto max-h-[42rem] w-auto object-contain transition-transform duration-700 ease-[var(--ease-luxe)] group-hover/plan:scale-[1.015]"
                      />
                    </OpenGalleryButton>
                  ))}
                </section>
              </SectionReveal>
            ) : null}

            <SectionReveal className="mt-14 lg:mt-20">
              <section aria-labelledby="epc-heading">
                <SectionHeading id="epc-heading">Energy performance</SectionHeading>
                {property.epc?.image ? (
                  <figure className="mt-6 inline-block max-w-full rounded-[2px] border border-line bg-white p-4">
                    <Image
                      src={property.epc.image.src}
                      alt={property.epc.image.alt}
                      width={property.epc.image.width}
                      height={property.epc.image.height}
                      sizes="(min-width: 768px) 36rem, 92vw"
                      className="h-auto w-full max-w-xl"
                      style={{ maxWidth: `min(100%, ${property.epc.image.width}px)` }}
                    />
                    <figcaption className="mt-3 text-[0.8125rem] text-ink-faint">Energy Performance Certificate (EPC) rating graph</figcaption>
                  </figure>
                ) : property.epc?.externalUrl ? (
                  <p className="mt-6 text-[0.9375rem] text-ink-soft">
                    The Energy Performance Certificate (EPC) for this home is hosted by the agent&rsquo;s EPC provider.{" "}
                    <a
                      href={property.epc.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-plum-700 underline decoration-plum-300 underline-offset-4"
                    >
                      View the EPC
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </p>
                ) : (
                  <p className="mt-6 text-[0.9375rem] text-ink-soft">
                    An EPC is not published with this listing online. Please ask the {isSale ? "sales" : "lettings"} team for a copy.
                  </p>
                )}
              </section>
            </SectionReveal>

            {property.location.lat !== null && property.location.lng !== null ? (
              <SectionReveal className="mt-14 lg:mt-20">
                <section aria-labelledby="location-heading">
                  <SectionHeading id="location-heading">Location</SectionHeading>
                  <p className="mt-3 text-[0.9375rem] text-ink-soft">{address}</p>
                  <div className="mt-6">
                    <LocationMap lat={property.location.lat} lng={property.location.lng} label={address} />
                  </div>
                </section>
              </SectionReveal>
            ) : null}

            <section aria-labelledby="notes-heading" className="mt-14 border-t border-line pt-10 lg:mt-20">
              <h2 id="notes-heading" className="eyebrow text-ink-faint">
                Important information
              </h2>
              <div className="mt-5 space-y-4 text-[0.8125rem] leading-relaxed text-ink-faint">
                {!isSale && property.feesApply ? (
                  <p>
                    <strong className="font-semibold text-ink-soft">Fees apply.</strong> See the{" "}
                    <Link href="/fees#tenants" className="text-plum-700 underline decoration-plum-300 underline-offset-4">
                      tenant fees and deposits
                    </Link>{" "}
                    that may be charged.
                  </p>
                ) : null}
                <p>{isSale ? SALES_DISCLAIMER : LETTINGS_DISCLAIMER}</p>
                {isSale ? <p>{SALES_MORTGAGE_NOTE}</p> : null}
                <p>
                  Listing reference {property.id}.{" "}
                  <a href={property.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
                    Original listing on majorestate.com
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
              </div>
            </section>
          </div>

          <aside aria-label="Price and contact" className="print-hidden hidden lg:col-span-4 lg:block">
            <div className="sticky top-[calc(var(--header-h)+1.5rem)] space-y-6">
              <div className="animate-fade-up rounded-[4px] border border-line bg-paper p-8 shadow-[0_30px_70px_-50px_rgba(38,4,26,0.45)] [animation-delay:0.2s]">
                <StatusBadge property={property} always />
                <Price label={property.priceLabel} qualifier={property.priceQualifier} className="mt-5" amountClassName="text-[2.75rem]" />
                <p className="mt-3 text-[0.9375rem] text-ink-soft">{property.title}</p>
                <div className="mt-8 flex flex-col gap-3">
                  <ButtonAnchor href="#enquire" size="lg">
                    {cta.label}
                  </ButtonAnchor>
                  <ButtonAnchor href={contact.phoneHref} variant="outline" size="lg" arrow={false}>
                    <span className="inline-flex items-center gap-2.5">
                      <Phone aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
                      {contact.phone}
                    </span>
                  </ButtonAnchor>
                </div>
                <p className="mt-6 text-[0.8125rem] leading-relaxed text-ink-faint">
                  {isSale ? "Sales" : "Lettings"} team:{" "}
                  <a href={`mailto:${teamEmail}`} className="text-plum-700 hover:text-plum-900">
                    {teamEmail}
                  </a>
                  <br />
                  Quote reference {property.id}
                </p>
              </div>
              <ShareActions title={`${property.title}, ${address}`} url={absoluteUrl(path)} />
            </div>
          </aside>
        </div>

        <div className="container-page -mt-8 mb-12 lg:hidden">
          <ShareActions title={`${property.title}, ${address}`} url={absoluteUrl(path)} />
        </div>

        <section id="enquire" aria-labelledby="enquire-heading" className="print-hidden scroll-mt-24 bg-sand/70 py-20 lg:py-28">
          <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="eyebrow text-plum-600">{property.location.town ?? listLabel}</p>
              <h2 id="enquire-heading" className="text-display-md mt-4 text-ink">
                {cta.heading}
              </h2>
              <p className="mt-5 max-w-md text-[1.0625rem] leading-relaxed text-ink-soft">
                Send the {isSale ? "sales" : "lettings"} team a message about {address}, or call us on{" "}
                <a href={contact.phoneHref} className="font-semibold whitespace-nowrap text-plum-700">
                  {contact.phone}
                </a>
                .
              </p>
              <dl className="mt-10 space-y-1.5 text-[0.875rem] text-ink-soft">
                {contact.hours.map((h) => (
                  <div key={h.days} className="flex max-w-xs justify-between gap-6 border-b border-line-strong/60 pb-1.5">
                    <dt>{h.days}</dt>
                    <dd className="tabular text-ink">{h.opens ? `${h.opens} – ${h.closes}` : "Closed"}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-[4px] bg-paper p-6 shadow-[0_30px_80px_-50px_rgba(38,4,26,0.5)] sm:p-10 lg:col-span-7">
              <PropertyEnquiryForm slug={property.slug} defaultRequest={cta.request} deliveryReady={deliveryReady} teamEmail={teamEmail} />
            </div>
          </div>
        </section>
      </article>

      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="print-hidden container-page py-20 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-plum-600">{listLabel}</p>
              <h2 id="related-heading" className="text-display-md mt-4">
                Similar homes
              </h2>
            </div>
            <TextLink href={`/properties?type=${property.listingType}`}>
              {isSale ? "All homes for sale" : "All homes to rent"}
            </TextLink>
          </div>
          <Stagger className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-3 xl:gap-x-10" stagger={0.1}>
            {related.map((p) => (
              <PropertyCard key={p.id} property={p} sizes="(min-width: 1280px) 29vw, (min-width: 640px) 45vw, 92vw" />
            ))}
          </Stagger>
        </section>
      ) : null}

      <MobileEnquiryBar label={cta.label} targetId="enquire" />

      <JsonLd
        data={[
          listingJsonLd(property),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: listLabel, path: `/properties?type=${property.listingType}` },
            { name: address, path },
          ]),
        ]}
      />
    </>
  );
}
