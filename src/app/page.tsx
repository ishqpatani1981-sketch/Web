import type { Metadata } from "next";
import { Approach } from "@/components/home/approach";
import { Hero } from "@/components/home/hero";
import { IntroStatement } from "@/components/home/intro-statement";
import { QuickSearch } from "@/components/home/quick-search";
import { ServicesList } from "@/components/home/services-list";
import { Showcase } from "@/components/home/showcase";
import { Stats } from "@/components/home/stats";
import { Testimonials } from "@/components/home/testimonials";
import { ValuationCta } from "@/components/home/valuation-cta";
import { MaskedText } from "@/components/motion/reveal";
import { SectionReveal } from "@/components/motion/section-reveal";
import { TextLink } from "@/components/ui/button";
import { getAvailability, getLocationSuggestions, getShowcaseProperties, toCardData } from "@/data/properties";
import { stockImage } from "@/data/stock";
import { approach, services } from "@/content/services";
import { featuredTestimonials } from "@/content/testimonials";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: { absolute: "Major Estates | Independent estate & letting agents in Harrow" },
  description: site.description,
  path: "/",
});

export default function HomePage() {
  const availability = getAvailability();
  const availableTotal = availability.sale.available + availability.rent.available;
  const showcase = getShowcaseProperties(8).map((p) => toCardData(p));
  const serviceRows = services.map((s) => ({ id: s.id, title: s.title, summary: s.summary, image: stockImage(s.image) }));

  return (
    <>
      <Hero forSale={availability.sale.available} toRent={availability.rent.available} />

      <IntroStatement
        eyebrow="Welcome to Major Estates"
        text="A well established, independent estate and letting agent on Wealdstone High Street, bringing over 30 years’ experience in the property industry and a dedicated, named contact who keeps you updated every step of the way."
      >
        <div className="mt-12 flex flex-wrap gap-x-10 gap-y-4">
          <TextLink href="/about">About Major Estates</TextLink>
          <TextLink href="/services">Our services</TextLink>
        </div>
      </IntroStatement>

      <Showcase properties={showcase} total={availableTotal} />

      <section aria-labelledby="search-heading" className="bg-sand py-24 sm:py-32">
        <div className="container-page">
          <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow text-plum-600">Property search</p>
              <MaskedText as="h2" id="search-heading" text="Find your next home" className="text-display-lg mt-4" />
            </div>
            <p className="max-w-md text-[1rem] leading-relaxed text-ink-soft lg:col-span-5">
              Search {availability.total} listings from Major Estates, from studios to family homes, across Harrow,
              Wealdstone, Wembley, Pinner and beyond.
            </p>
          </div>
          <SectionReveal>
            <QuickSearch locations={getLocationSuggestions()} />
          </SectionReveal>
        </div>
      </section>

      <section aria-labelledby="services-heading" className="py-24 sm:py-32 lg:py-40">
        <div className="container-page">
          <div className="mb-14 grid gap-6 lg:mb-20 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow text-plum-600">What we do</p>
              <MaskedText
                as="h2"
                id="services-heading"
                text="Sales, lettings and mortgages under one roof"
                className="text-display-lg mt-4 max-w-[18ch]"
              />
            </div>
            <div className="lg:col-span-5 lg:justify-self-end">
              <TextLink href="/services">All services</TextLink>
            </div>
          </div>
          <ServicesList rows={serviceRows} />
        </div>
      </section>

      <Approach
        items={approach}
        intro="Our reputation is built upon a passion for customer service, achieving speedy sales and rentals, and effective management of properties for landlords, all at competitive prices."
      />

      <section aria-labelledby="trust-heading" className="py-24 sm:py-32 lg:py-40">
        <div className="container-page">
          <div className="mb-16 max-w-3xl">
            <p className="eyebrow text-plum-600">Trust matters</p>
            <MaskedText
              as="h2"
              id="trust-heading"
              text="Proud to be trusted by landlords and vendors"
              className="text-display-lg mt-4"
            />
          </div>
          <Stats
            stats={[
              { value: 30, display: "Over 30 years", suffix: "+", label: "Years’ experience in the property industry" },
              { value: 400, display: "Over 400 landlords", suffix: "+", label: "Landlords who rent and manage their properties with us" },
              { value: null, display: "100s", label: "Of properties successfully sold for vendors" },
            ]}
          />

          <div className="mt-28 grid gap-12 lg:mt-40 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow text-plum-600">In their words</p>
              <h2 className="text-display-md mt-4">What our clients say</h2>
              <p className="mt-6 max-w-xs text-[0.875rem] leading-relaxed text-ink-faint">
                Reviews as published on our testimonials page.
              </p>
              <div className="mt-8">
                <TextLink href="/about#reviews">Read all reviews</TextLink>
              </div>
            </div>
            <div className="lg:col-span-8">
              <Testimonials items={featuredTestimonials} />
            </div>
          </div>
        </div>
      </section>

      <ValuationCta />
    </>
  );
}
