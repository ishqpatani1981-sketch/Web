import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHeader } from "@/components/layout/page-hero";
import { SectionReveal } from "@/components/motion/section-reveal";
import { LocationMap } from "@/components/property/location-map";
import { JsonLd } from "@/components/seo/json-ld";
import { isDeliveryConfigured } from "@/lib/enquiry/deliver";
import { DEPARTMENTS, type Department } from "@/lib/enquiry/constants";
import { pageMetadata } from "@/lib/metadata";
import { absoluteUrl, addressLines, company, contact, documents } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Contact us",
  description:
    "Call Major Estates on 020 8424 8686, email the sales, lettings or mortgage team, or visit our office at 77 High Street, Wealdstone, Harrow HA3 5DQ.",
  path: "/contact",
  shareTitle: "Contact Major Estates",
});

const teams = [
  { label: "Sales", email: contact.emails.sales },
  { label: "Lettings", email: contact.emails.lettings },
  { label: "Mortgages", email: contact.emails.mortgages },
];

const linkClass = "text-plum-700 underline decoration-plum-300 underline-offset-4 hover:text-plum-900";

function FormSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading the contact form" className="space-y-6">
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-2">
          <div className="h-3 w-32 rounded bg-sand" />
          <div className="h-12 rounded-[2px] bg-sand/70" />
        </div>
      ))}
      <div className="h-36 rounded-[2px] bg-sand/70" />
    </div>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/contact">, "searchParams">) {
  const { department } = await searchParams;
  const preset = typeof department === "string" && (DEPARTMENTS as readonly string[]).includes(department) ? (department as Department) : null;
  const ready = (["sales", "lettings", "mortgages", "default"] as const).every((route) => isDeliveryConfigured(route));
  return <ContactForm defaultDepartment={preset} deliveryReady={ready} teamEmail={contact.emails.sales} />;
}

export default function ContactPage({ searchParams }: PageProps<"/contact">) {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        eyebrow="Contact Major Estates"
        title="Get in *touch*"
        intro={<p>Call us, email the team you need, or pop into our friendly local office on the High Street, Wealdstone.</p>}
      />

      <section aria-label="Contact details and form" className="container-page pb-24 sm:pb-32">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-12 lg:col-span-4">
            <SectionReveal>
              <h2 className="eyebrow text-ink-faint">Call us</h2>
              <a href={contact.phoneHref} className="font-display tabular mt-3 block text-[clamp(2.25rem,3.6vw,3rem)] leading-none text-plum-700 hover:text-plum-900">
                {contact.phone}
              </a>
            </SectionReveal>

            <SectionReveal delay={0.05}>
              <h2 className="eyebrow text-ink-faint">Email a team</h2>
              <dl className="mt-4 divide-y divide-line border-y border-line">
                {teams.map((t) => (
                  <div key={t.label} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3.5">
                    <dt className="text-[0.9375rem] text-ink-soft">{t.label}</dt>
                    <dd>
                      <a href={`mailto:${t.email}`} className={`text-[0.9375rem] ${linkClass}`}>
                        {t.email}
                      </a>
                    </dd>
                  </div>
                ))}
              </dl>
            </SectionReveal>

            <SectionReveal delay={0.1}>
              <h2 className="eyebrow text-ink-faint">Visit us</h2>
              <address className="mt-4 text-[1.0625rem] leading-relaxed text-ink not-italic">
                Major Estates
                {addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Major Estates, ${addressLines.join(", ")}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-plum-700 hover:text-plum-900"
              >
                Get directions
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="sr-only"> (Google Maps, opens in a new tab)</span>
              </a>
            </SectionReveal>

            <SectionReveal delay={0.15}>
              <h2 className="eyebrow text-ink-faint">Opening hours</h2>
              <dl className="mt-4 space-y-2 text-[0.9375rem]">
                {contact.hours.map((h) => (
                  <div key={h.days} className="flex justify-between gap-4 border-b border-line pb-2">
                    <dt className="text-ink-soft">{h.days}</dt>
                    <dd className="tabular text-ink">{h.opens ? `${h.opens} – ${h.closes}` : "Closed"}</dd>
                  </div>
                ))}
              </dl>
            </SectionReveal>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <SectionReveal>
              <div className="rounded-[2px] border border-line bg-white p-6 sm:p-10 lg:p-12">
                <h2 className="text-display-sm">Send us a message</h2>
                <p className="mt-3 mb-8 max-w-lg text-[0.9375rem] leading-relaxed text-ink-soft">
                  Choose the team you need and we&rsquo;ll get back to you. For a valuation, please use our{" "}
                  <Link href="/valuation" className={linkClass}>
                    valuation form
                  </Link>
                  .
                </p>
                <Suspense fallback={<FormSkeleton />}>
                  <Form searchParams={searchParams} />
                </Suspense>
              </div>
            </SectionReveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="map-heading" className="container-page pb-24 sm:pb-32">
        <h2 id="map-heading" className="eyebrow mb-6 text-ink-faint">
          Find our office
        </h2>
        <LocationMap
          lat={contact.geo.lat}
          lng={contact.geo.lng}
          zoom={1.6}
          frameClassName="aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/8]"
          label="the Major Estates office"
          title="Map showing the Major Estates office at 77 High Street, Wealdstone"
          caption="77 High Street, Wealdstone, Harrow HA3 5DQ"
        />
      </section>

      <section aria-labelledby="complaints-heading" className="border-t border-line bg-sand/50 py-20 sm:py-24">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="complaints-heading" className="text-display-sm">
              Complaints
            </h2>
          </div>
          <div className="space-y-5 text-[0.9375rem] leading-relaxed text-ink-soft lg:col-span-7 lg:col-start-6">
            <p>
              If something has gone wrong, please tell us so we can put it right. Our{" "}
              <a href={documents.complaints} className={linkClass}>
                complaints procedure (PDF)
              </a>{" "}
              explains how we handle complaints about our estate agency and lettings services. We are members of{" "}
              <a href="https://www.tpos.co.uk/" target="_blank" rel="noopener noreferrer" className={linkClass}>
                The Property Ombudsman
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              .
            </p>
            <p>
              For mortgage and insurance matters, please write to the Compliance Officer, Major Estates Financial Services,
              77 High Street, Wealdstone, HA3 5DQ, or telephone {contact.phone}. A summary of our internal complaints handling
              procedures is available on request. If you cannot settle your complaint with us, you may be entitled to refer it
              to the Financial Ombudsman Service at{" "}
              <a href="https://www.financial-ombudsman.org.uk/" target="_blank" rel="noopener noreferrer" className={linkClass}>
                www.financial-ombudsman.org.uk
                <span className="sr-only"> (opens in a new tab)</span>
              </a>{" "}
              or by calling 0800 023 4567.
            </p>
            <p className="text-[0.8125rem] text-ink-faint">
              {company.agency.name} trading as {company.agency.tradingAs}. Company registration no. {company.agency.number}.{" "}
              {company.financial.name}. Company registration no. {company.financial.number}.
            </p>
          </div>
        </div>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: absoluteUrl("/contact"),
          name: "Contact Major Estates",
          mainEntity: { "@id": absoluteUrl("/#organization") },
        }}
      />
    </>
  );
}
