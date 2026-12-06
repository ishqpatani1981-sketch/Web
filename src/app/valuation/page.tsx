import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ValuationForm } from "@/components/forms/valuation-form";
import { PageHeader } from "@/components/layout/page-hero";
import { ImageWipe } from "@/components/motion/reveal";
import { SectionReveal } from "@/components/motion/section-reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonAnchor } from "@/components/ui/button";
import { stockImage } from "@/data/stock";
import { isDeliveryConfigured } from "@/lib/enquiry/deliver";
import { pageMetadata } from "@/lib/metadata";
import { contact } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Free property valuation",
  description:
    "Thinking of selling or letting, or just curious what your home is worth? Book a free, no obligation sales or lettings valuation with Major Estates in Harrow.",
  path: "/valuation",
  shareTitle: "Free, no obligation valuation | Major Estates",
});

const linkClass = "text-plum-700 underline decoration-plum-300 underline-offset-4 hover:text-plum-900";

function FormSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading the valuation form" className="space-y-6">
      <div className="flex gap-2.5">
        <div className="h-11 w-28 rounded-full bg-sand" />
        <div className="h-11 w-28 rounded-full bg-sand" />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-2">
          <div className="h-3 w-32 rounded bg-sand" />
          <div className="h-12 rounded-[2px] bg-sand/70" />
        </div>
      ))}
    </div>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/valuation">, "searchParams">) {
  const { service } = await searchParams;
  const preset = service === "sales" || service === "lettings" ? service : null;
  const ready = isDeliveryConfigured("sales") && isDeliveryConfigured("lettings");
  return <ValuationForm defaultService={preset} deliveryReady={ready} teamEmail={contact.emails.sales} />;
}

export default function ValuationPage({ searchParams }: PageProps<"/valuation">) {
  const image = stockImage("kitchen-2");
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Valuation" }]}
        eyebrow="Free, no obligation valuation"
        title="How much is your property *worth?*"
        intro={
          <p>
            Whether you are thinking of selling or letting your property, or are just curious to know how much your home is
            worth, we offer a free, no obligation valuation.
          </p>
        }
      />

      <section aria-label="Request a valuation" className="container-page pb-24 sm:pb-32">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="space-y-10 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <ImageWipe from="bottom" className="aspect-[4/3] overflow-hidden rounded-[2px] lg:aspect-[4/5]">
                <div className="relative h-full w-full">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 1024px) 30vw, 92vw"
                    placeholder={image.blurDataURL as `data:image/${string}`}
                    className="object-cover"
                  />
                </div>
              </ImageWipe>
              <SectionReveal>
                <h2 className="eyebrow text-ink-faint">Prefer to talk?</h2>
                <p className="mt-3 text-[1rem] leading-relaxed text-ink-soft">
                  Just call us, or fill in the form, and we will contact you to arrange an appointment at a time and date to
                  suit you.
                </p>
                <ButtonAnchor href={contact.phoneHref} variant="outline" arrow={false} className="mt-6">
                  Call {contact.phone}
                </ButtonAnchor>
              </SectionReveal>
            </div>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <SectionReveal>
              <div className="rounded-[2px] border border-line bg-white p-6 sm:p-10 lg:p-12">
                <h2 className="text-display-sm">Book your valuation</h2>
                <p className="mt-3 mb-8 max-w-lg text-[0.9375rem] leading-relaxed text-ink-soft">
                  Tell us about the property and how to reach you. To find out more first, see how we help with{" "}
                  <Link href="/services#selling" className={linkClass}>
                    selling
                  </Link>{" "}
                  and{" "}
                  <Link href="/services#lettings" className={linkClass}>
                    letting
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

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Valuation", path: "/valuation" },
        ])}
      />
    </>
  );
}
