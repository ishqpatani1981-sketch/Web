import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { StickyChapters } from "@/components/about/sticky-chapters";
import { PageHero } from "@/components/layout/page-hero";
import { DrawnRule, MaskedText, Stagger } from "@/components/motion/reveal";
import { SectionReveal } from "@/components/motion/section-reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonAnchor, ButtonLink } from "@/components/ui/button";
import { aboutChapters, aboutIntro, membershipNotes } from "@/content/about";
import { testimonials } from "@/content/testimonials";
import { stockImage } from "@/data/stock";
import { pageMetadata } from "@/lib/metadata";
import { addressLines, company, contact, memberships } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "About us",
  description:
    "A well established, independent estate and letting agent on Wealdstone High Street, Harrow, with over 30 years’ experience in the property industry and a dedicated, named contact for every client.",
  path: "/about",
  shareTitle: "About Major Estates",
});

const facts = [
  { value: "30+", spoken: "Over 30", label: "Years’ experience in the property industry" },
  { value: "400+", spoken: "Over 400", label: "Landlords who trust us to rent and manage their properties" },
  { value: "100s", spoken: "Hundreds", label: "Of properties sold for vendors, generally at market price or higher" },
];

const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Major Estates, ${addressLines.join(", ")}`)}`;

export default function AboutPage() {
  const adviser = company.financial.adviser;

  return (
    <>
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
        eyebrow="About Major Estates"
        title="Established. Independent. *Personal.*"
        intro={<p>{aboutIntro}</p>}
        image={stockImage("modern-home-dusk-2")}
      />

      <section aria-labelledby="facts-heading" className="py-24 sm:py-32 lg:py-40">
        <div className="container-page grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="eyebrow text-plum-600">At a glance</p>
            <MaskedText as="h2" id="facts-heading" text="Experience you can rely on" className="text-display-lg mt-4 max-w-[11ch]" />
          </div>
          <div className="lg:col-span-7">
            <SectionReveal>
              <p className="font-display text-[clamp(1.5rem,2.4vw,2.25rem)] leading-snug font-light text-ink">
                We bring over 30 years’ experience in the property industry, with a proven track record of success for our
                clients, and a professional, dedicated team ready to help, whether you want a free valuation or your ideal
                property to buy or rent.
              </p>
            </SectionReveal>
            <dl className="mt-16 grid gap-x-10 gap-y-14 sm:grid-cols-3">
              {facts.map((f, i) => (
                <div key={f.label} className="flex flex-col">
                  <dd className="order-1">
                    <DrawnRule className="block h-px w-full origin-left bg-plum-700" delay={i * 0.1} />
                    <span className="sr-only">{f.spoken}</span>
                    <span aria-hidden="true" className="font-display tabular mt-7 block text-[clamp(3.25rem,5.5vw,5rem)] leading-none font-light text-plum-700">
                      {f.value}
                    </span>
                  </dd>
                  <dt className="order-2 mt-4 max-w-[26ch] text-[0.9375rem] leading-relaxed text-ink-soft">{f.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section aria-labelledby="story-heading" className="pb-24 sm:pb-32 lg:pb-24">
        <div className="container-page">
          <div className="mb-16 max-w-3xl lg:mb-8">
            <p className="eyebrow text-plum-600">How we work</p>
            <MaskedText as="h2" id="story-heading" text="Service with a personal touch" className="text-display-lg mt-4" />
          </div>
          <StickyChapters chapters={aboutChapters.map((c) => ({ ...c, image: stockImage(c.image) }))} />
        </div>
      </section>

      <section aria-labelledby="adviser-heading" className="on-dark bg-plum-950 py-24 text-white sm:py-32 lg:py-40">
        <div className="container-page grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-5">
            <p className="eyebrow text-white/60">Mortgages in the same office</p>
            <MaskedText as="h2" id="adviser-heading" text="Independent advice under one roof" className="text-display-lg mt-4 max-w-[12ch]" />
            <p className="mt-8 max-w-md text-[1.0625rem] leading-relaxed text-white/75">
              We have an independent, in-house mortgage adviser dealing with the whole of the market, to find the appropriate
              residential or buy-to-let mortgage deal for you.
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <SectionReveal>
              <article aria-labelledby="adviser-name" className="rounded-[2px] border border-white/15 bg-white/[0.03] p-8 sm:p-12">
                <div className="flex items-center gap-5">
                  <span aria-hidden="true" className="font-display flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-white/25 text-2xl">
                    DS
                  </span>
                  <div>
                    <h3 id="adviser-name" className="font-display text-[2rem] leading-tight">
                      {adviser.name}
                    </h3>
                    <p className="mt-1 text-[0.9375rem] text-white/70">{adviser.role}</p>
                  </div>
                </div>
                <p className="mt-8 text-[0.9375rem] leading-relaxed text-white/75">
                  {company.financial.name} is authorised and regulated by the Financial Conduct Authority, registration number{" "}
                  {company.financial.fcaNumber}. Your mortgage consultation is free and quotes are obligation free.**
                </p>
                <dl className="mt-8 grid gap-6 border-t border-white/15 pt-8 sm:grid-cols-2">
                  <div>
                    <dt className="eyebrow text-white/60">Office</dt>
                    <dd className="mt-2">
                      <a href={contact.phoneHref} className="font-display tabular text-2xl hover:text-plum-200">
                        {contact.phone}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="eyebrow text-white/60">Mobile</dt>
                    <dd className="mt-2">
                      <a href={adviser.mobileHref} className="font-display tabular text-2xl hover:text-plum-200">
                        {adviser.mobile}
                      </a>
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="eyebrow text-white/60">Email</dt>
                    <dd className="mt-2">
                      <a href={`mailto:${contact.emails.mortgages}`} className="link-underline pb-0.5 text-[1.0625rem] text-white/90 hover:text-white">
                        {contact.emails.mortgages}
                      </a>
                    </dd>
                  </div>
                </dl>
                <div className="mt-10">
                  <ButtonLink href="/services#mortgages" variant="light">
                    Mortgage services
                  </ButtonLink>
                </div>
                <div className="mt-8 space-y-1 text-[0.8125rem] leading-relaxed text-white/55">
                  <p>** There may be an application fee depending upon client circumstances.</p>
                  <p>Your home may be repossessed if you do not keep up repayments on your mortgage.</p>
                </div>
              </article>
            </SectionReveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="memberships-heading" className="py-24 sm:py-32 lg:py-40">
        <div className="container-page">
          <div className="mb-14 grid gap-6 lg:mb-20 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow text-plum-600">Peace of mind</p>
              <MaskedText as="h2" id="memberships-heading" text="Regulated, protected and accountable" className="text-display-lg mt-4 max-w-[14ch]" />
            </div>
            <p className="max-w-md text-[1rem] leading-relaxed text-ink-soft lg:col-span-5 lg:justify-self-end">
              Major Estates is a voluntary member of key industry and regulatory organisations and follows their codes of
              practice, giving vendors, landlords, tenants and buyers assurance of our service levels.
            </p>
          </div>
          <Stagger as="ul" itemAs="li" className="grid gap-px overflow-hidden rounded-[2px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3" itemClassName="bg-ivory">
            {[
              ...memberships.map((m) => {
                const pdf = m.url.endsWith(".pdf");
                return (
                  <div key={m.short} className="flex h-full flex-col p-8 sm:p-10">
                    <p className="font-display text-[2.75rem] leading-none text-plum-700">{m.short}</p>
                    <h3 className="mt-5 text-[1rem] font-semibold text-ink">{m.name}</h3>
                    <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">{membershipNotes[m.short]}</p>
                    {m.short === "CMP" ? (
                      <p className="mt-3 text-[0.875rem] text-ink-faint">Scheme reference {company.cmpSchemeRef}</p>
                    ) : null}
                    <a
                      href={m.url}
                      {...(pdf ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                      className="group/link mt-auto inline-flex items-center gap-2 pt-8 text-[0.75rem] font-semibold tracking-[0.16em] text-plum-700 uppercase hover:text-plum-900"
                    >
                      <span className="link-underline pb-1">{pdf ? "View our certificate (PDF)" : "Visit website"}</span>
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {pdf ? null : <span className="sr-only">(opens in a new tab)</span>}
                    </a>
                  </div>
                );
              }),
              <div key="fees" className="flex h-full flex-col bg-sand/70 p-8 sm:p-10">
                <p className="font-display text-[2.75rem] leading-none text-plum-700">Fees</p>
                <h3 className="mt-5 text-[1rem] font-semibold text-ink">Fees and documents</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">
                  Tenant and landlord fees, our Client Money Protection certificate and our complaints procedure.
                </p>
                <Link
                  href="/fees"
                  className="group/link mt-auto inline-flex items-center gap-2 pt-8 text-[0.75rem] font-semibold tracking-[0.16em] text-plum-700 uppercase hover:text-plum-900"
                >
                  <span className="link-underline pb-1">Fees &amp; documents</span>
                </Link>
              </div>,
            ]}
          </Stagger>
        </div>
      </section>

      <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-24 bg-sand/60 py-24 sm:py-32 lg:py-40">
        <div className="container-page">
          <div className="mb-14 grid gap-6 lg:mb-20 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow text-plum-600">In their words</p>
              <MaskedText as="h2" id="reviews-heading" text="What our clients say" className="text-display-lg mt-4" />
            </div>
            <p className="max-w-md text-[0.9375rem] leading-relaxed text-ink-faint lg:col-span-5 lg:justify-self-end">
              All {testimonials.length} reviews from our testimonials page, where they appear under the heading “Google
              reviews”. Shown in full, as written.
            </p>
          </div>
          <div className="columns-1 gap-6 md:columns-2 xl:columns-3">
            {testimonials.map((t) => {
              const short = t.quote.length < 160;
              return (
                <SectionReveal key={t.name} y={28} className="mb-6 break-inside-avoid">
                  <figure className="rounded-[2px] bg-white p-8 shadow-[0_1px_0_rgba(34,26,31,0.04)] sm:p-10">
                    <blockquote
                      className={
                        short
                          ? "font-display text-[1.75rem] leading-snug font-light text-ink"
                          : "text-[1rem] leading-relaxed text-ink-soft"
                      }
                    >
                      <p>
                        <span aria-hidden="true" className="text-plum-400">
                          “
                        </span>
                        {t.quote}
                        <span aria-hidden="true" className="text-plum-400">
                          ”
                        </span>
                      </p>
                    </blockquote>
                    <figcaption className="mt-7 flex items-center gap-3">
                      <span aria-hidden="true" className="h-px w-8 bg-plum-700" />
                      <span className="text-[0.875rem] font-semibold text-ink">{t.name}</span>
                    </figcaption>
                  </figure>
                </SectionReveal>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="visit-heading" className="py-24 sm:py-32 lg:py-40">
        <div className="container-page grid gap-14 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-6">
            <p className="eyebrow text-plum-600">Visit us</p>
            <MaskedText as="h2" id="visit-heading" text="Pop in for a no obligation chat" className="text-display-lg mt-4 max-w-[13ch]" />
            <p className="mt-8 max-w-md text-[1.0625rem] leading-relaxed text-ink-soft">
              Call us, or pop into our friendly local office on the High Street, Wealdstone.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/contact">Contact us</ButtonLink>
              <ButtonAnchor href={contact.phoneHref} variant="outline" arrow={false}>
                Call {contact.phone}
              </ButtonAnchor>
            </div>
          </div>
          <div className="grid gap-10 sm:grid-cols-2 lg:col-span-5 lg:col-start-8">
            <div>
              <h3 className="eyebrow text-ink-faint">Office</h3>
              <address className="mt-4 text-[1rem] leading-relaxed text-ink not-italic">
                {addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              <a
                href={directions}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-plum-700 underline decoration-plum-300 underline-offset-4 hover:text-plum-900"
              >
                Get directions
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="sr-only">(Google Maps, opens in a new tab)</span>
              </a>
            </div>
            <div>
              <h3 className="eyebrow text-ink-faint">Opening hours</h3>
              <dl className="mt-4 space-y-2 text-[0.9375rem]">
                {contact.hours.map((h) => (
                  <div key={h.days} className="flex justify-between gap-4 border-b border-line pb-2">
                    <dt className="text-ink-soft">{h.days}</dt>
                    <dd className="tabular text-ink">{h.opens ? `${h.opens} – ${h.closes}` : "Closed"}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
    </>
  );
}
