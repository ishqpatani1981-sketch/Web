import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { Parallax } from "@/components/motion/parallax";
import { ImageWipe, MaskedText, Stagger } from "@/components/motion/reveal";
import { SectionReveal } from "@/components/motion/section-reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonAnchor, ButtonLink } from "@/components/ui/button";
import { serviceNotes, services, type Service } from "@/content/services";
import { stockImage } from "@/data/stock";
import { pageMetadata } from "@/lib/metadata";
import { absoluteUrl, company, contact, documents } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Services: selling, buying, lettings, management and mortgages",
  description:
    "Sales, lettings, property management, free valuations and independent, whole-of-market mortgage advice from Major Estates on Wealdstone High Street, Harrow.",
  path: "/services",
  shareTitle: "Services | Major Estates",
});

const pad = (n: number) => String(n).padStart(2, "0");

/** Small print that belongs with a service, word for word from the agent's pages. */
function ServiceNotes({ id }: { id: Service["id"] }) {
  if (id === "lettings" || id === "property-management") {
    return (
      <div className="mt-10 space-y-2 border-t border-line pt-6 text-[0.8125rem] leading-relaxed text-ink-faint">
        <p>
          Our tenant and landlord fees are set out on our{" "}
          <Link href="/fees" className="text-plum-700 underline decoration-plum-300 underline-offset-4 hover:text-plum-900">
            fees and documents
          </Link>{" "}
          page.
        </p>
      </div>
    );
  }
  if (id === "mortgages") {
    return (
      <div className="mt-10 space-y-3 border-t border-line pt-6 text-[0.8125rem] leading-relaxed text-ink-faint">
        <p>{serviceNotes.buyToLet}</p>
        <p>{serviceNotes.applicationFee}</p>
        <p className="font-semibold text-ink-soft">{serviceNotes.repossession}</p>
        <p>
          {company.financial.name} is authorised and regulated by the Financial Conduct Authority, registration number{" "}
          {company.financial.fcaNumber}.
        </p>
        <p>
          For mortgage and insurance matters, if you wish to register a complaint, please write to the Compliance Officer,
          Major Estates Financial Services, 77 High Street, Wealdstone, HA3 5DQ, or telephone {contact.phone}. A summary of
          our internal complaints handling procedures is available on request. If you cannot settle your complaint with us,
          you may be entitled to refer it to the Financial Ombudsman Service at{" "}
          <a
            href="https://www.financial-ombudsman.org.uk/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-plum-700 underline decoration-plum-300 underline-offset-4 hover:text-plum-900"
          >
            www.financial-ombudsman.org.uk
            <span className="sr-only"> (opens in a new tab)</span>
          </a>{" "}
          or by calling 0800 023 4567.
        </p>
      </div>
    );
  }
  return null;
}

function MortgageAdviser() {
  const adviser = company.financial.adviser;
  return (
    <div className="mt-10 rounded-[2px] border border-line bg-white px-6 py-6 sm:px-8">
      <p className="eyebrow text-ink-faint">Your adviser</p>
      <p className="font-display mt-3 text-[1.75rem] leading-tight text-ink">{adviser.name}</p>
      <p className="mt-1 text-[0.9375rem] text-ink-soft">{adviser.role}</p>
      <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
        <a href={contact.phoneHref} className="tabular font-semibold text-plum-700 hover:text-plum-900">
          {contact.phone}
        </a>
        <a href={adviser.mobileHref} className="tabular font-semibold text-plum-700 hover:text-plum-900">
          {adviser.mobile}
        </a>
        <a href={`mailto:${contact.emails.mortgages}`} className="text-plum-700 underline decoration-plum-300 underline-offset-4 hover:text-plum-900">
          {contact.emails.mortgages}
        </a>
      </p>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
        eyebrow="Our services"
        title="Sales, lettings and mortgages *under one roof*"
        intro={
          <p>
            Whether you are selling, buying, letting or arranging a mortgage, our ‘personal touch’ ethos means a dedicated
            property expert works with you, and for you, every step of the way.
          </p>
        }
        image={stockImage("stair-dining")}
      >
        <nav aria-label="Services on this page">
          <ul className="flex flex-wrap gap-2">
            {services.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex h-10 items-center rounded-full border border-white/35 px-5 text-[0.8125rem] text-white/90 transition-colors duration-300 hover:border-white hover:bg-white hover:text-plum-900"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>

      {services.map((s, i) => {
        const image = stockImage(s.image);
        const flip = i % 2 === 1;
        return (
          <section
            key={s.id}
            id={s.id}
            aria-labelledby={`${s.id}-heading`}
            className="scroll-mt-[calc(var(--header-h)+1rem)] border-b border-line py-20 sm:py-28 lg:py-36"
          >
            <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-10">
              <div className={flip ? "lg:order-2 lg:col-span-6 lg:col-start-7" : "lg:col-span-6"}>
                <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
                  <ImageWipe from={flip ? "right" : "left"} className="aspect-[3/2] overflow-hidden rounded-[2px] lg:aspect-[4/5]">
                    <Parallax className="relative h-full w-full" distance={12}>
                      <Image
                        src={image.src}
                        alt={image.alt}
                        fill
                        sizes="(min-width: 1024px) 46vw, 92vw"
                        placeholder={image.blurDataURL as `data:image/${string}`}
                        className="object-cover"
                      />
                    </Parallax>
                  </ImageWipe>
                </div>
              </div>

              <div className={flip ? "lg:order-1 lg:col-span-5" : "lg:col-span-5 lg:col-start-8"}>
                <p className="eyebrow text-plum-600">
                  <span className="tabular mr-3 text-ink-faint">{pad(i + 1)}</span>
                  Service
                </p>
                <MaskedText as="h2" id={`${s.id}-heading`} text={s.title} className="text-display-lg mt-4" />
                <SectionReveal y={30}>
                  <p className="font-display mt-8 text-[clamp(1.375rem,2vw,1.75rem)] leading-snug font-light text-ink">{s.summary}</p>
                  <div className="mt-6 space-y-5 text-[1.0625rem] leading-relaxed text-ink-soft">
                    {s.body.map((p) => (
                      <p key={p.slice(0, 24)}>{p}</p>
                    ))}
                  </div>
                </SectionReveal>

                {s.includes ? (
                  <div className="mt-12">
                    <h3 className="eyebrow text-ink-faint">How we help</h3>
                    <Stagger as="ul" itemAs="li" className="mt-5 border-t border-line" itemClassName="border-b border-line" stagger={0.06} y={16}>
                      {s.includes.map((item) => (
                        <span key={item} className="flex gap-4 py-4 text-[1rem] leading-snug text-ink">
                          <span aria-hidden="true" className="mt-[0.7em] h-px w-4 shrink-0 bg-plum-500" />
                          {item}
                        </span>
                      ))}
                    </Stagger>
                  </div>
                ) : null}

                {s.id === "mortgages" ? <MortgageAdviser /> : null}

                <div className="mt-12 flex flex-wrap gap-3">
                  <ButtonLink href={s.cta.href}>{s.cta.label}</ButtonLink>
                  {s.id === "valuations" ? (
                    <ButtonAnchor href={contact.phoneHref} variant="outline" arrow={false}>
                      Call {contact.phone}
                    </ButtonAnchor>
                  ) : null}
                </div>

                <ServiceNotes id={s.id} />
              </div>
            </div>
          </section>
        );
      })}

      <section aria-labelledby="next-heading" className="bg-sand/60 py-24 sm:py-32">
        <div className="container-page">
          <div className="mb-14 max-w-2xl">
            <p className="eyebrow text-plum-600">Where to next</p>
            <MaskedText as="h2" id="next-heading" text="Let’s talk about your move" className="text-display-lg mt-4" />
          </div>
          <Stagger className="grid gap-6 md:grid-cols-2" stagger={0.12}>
            <div className="flex h-full flex-col rounded-[2px] bg-plum-950 p-10 text-white sm:p-12">
              <p className="eyebrow text-white/60">Selling or letting</p>
              <p className="font-display mt-5 text-[clamp(1.75rem,2.6vw,2.5rem)] leading-tight">Find out what your property is worth</p>
              <p className="mt-4 max-w-md text-[1rem] leading-relaxed text-white/75">
                A free, no obligation valuation, at a time and date to suit you.
              </p>
              <div className="mt-auto pt-10">
                <ButtonLink href="/valuation" variant="light">
                  Book a valuation
                </ButtonLink>
              </div>
            </div>
            <div className="flex h-full flex-col rounded-[2px] border border-line bg-white p-10 sm:p-12">
              <p className="eyebrow text-plum-600">Buying or renting</p>
              <p className="font-display mt-5 text-[clamp(1.75rem,2.6vw,2.5rem)] leading-tight text-ink">Browse our current homes</p>
              <p className="mt-4 max-w-md text-[1rem] leading-relaxed text-ink-soft">
                Homes for sale and to rent across Harrow, Wealdstone and the surrounding areas.
              </p>
              <div className="mt-auto flex flex-wrap gap-3 pt-10">
                <ButtonLink href="/properties?type=sale">For sale</ButtonLink>
                <ButtonLink href="/properties?type=rent" variant="outline">
                  To rent
                </ButtonLink>
              </div>
            </div>
          </Stagger>
          <p className="mt-10 text-[0.875rem] text-ink-faint">
            Landlords and tenants: see our{" "}
            <Link href="/fees" className="text-plum-700 underline decoration-plum-300 underline-offset-4 hover:text-plum-900">
              fees and documents
            </Link>
            , including our{" "}
            <a href={documents.cmpCertificate} className="text-plum-700 underline decoration-plum-300 underline-offset-4 hover:text-plum-900">
              Client Money Protection certificate
            </a>
            .
          </p>
        </div>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: services.map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Service",
              name: s.title,
              description: s.summary,
              url: absoluteUrl(`/services#${s.id}`),
              provider: { "@id": absoluteUrl("/#organization") },
              areaServed: { "@type": "City", name: "Harrow" },
            },
          })),
        }}
      />
    </>
  );
}
