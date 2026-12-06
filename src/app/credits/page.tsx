import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/layout/page-hero";
import { Stagger } from "@/components/motion/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { heroClips, licences } from "@/content/credits";
import { allStockImages } from "@/data/stock";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Image and video credits",
  description:
    "Credits and licences for the photography, video, fonts and icons used on the Major Estates website.",
  path: "/credits",
});

const linkClass = "text-plum-700 underline decoration-plum-300 underline-offset-4 hover:text-plum-900";

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 ${linkClass}`}>
      {children}
      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="grid gap-6 border-t border-line py-12 lg:grid-cols-12 lg:gap-10">
      <h2 className="text-display-sm lg:col-span-4">{title}</h2>
      <div className="text-[1rem] leading-relaxed text-ink-soft lg:col-span-8">{children}</div>
    </section>
  );
}

export default function CreditsPage() {
  const photos = allStockImages();
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Credits" }]}
        eyebrow="Credits"
        title="Image and video *credits*"
        intro={
          <p>
            Property photographs, floorplans and energy certificates on listing pages are supplied by Major Estates. Other
            photography and the homepage film are licensed stock, credited below; they illustrate the site and never show a
            Major Estates listing.
          </p>
        }
      />

      <div className="container-page pb-24 sm:pb-32">
        <Block title="Homepage film">
          <p>
            Edited from four clips under the <External href={licences.mixkit.url}>{licences.mixkit.name}</External>:
          </p>
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {heroClips.map((clip) => (
              <li key={clip.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3.5">
                <span className="text-ink">{clip.title}</span>
                <External href={clip.url}>Mixkit clip {clip.id}</External>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Photography">
          <p>
            Interior and architectural photographs from Unsplash, under the{" "}
            <External href={licences.unsplash.url}>{licences.unsplash.name}</External>.
          </p>
          <Stagger as="ul" itemAs="li" className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4" stagger={0.04} y={18}>
            {photos.map((photo) => (
              <a key={photo.name} href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="group block">
                <span className="relative block aspect-[4/3] overflow-hidden rounded-[2px] bg-sand">
                  <Image
                    src={photo.src}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 15vw, (min-width: 640px) 25vw, 45vw"
                    className="object-cover transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:scale-105"
                  />
                </span>
                <span className="mt-2 block text-[0.8125rem] leading-snug text-ink-soft group-hover:text-plum-700">
                  {photo.alt}
                  <span className="sr-only"> (view on Unsplash, opens in a new tab)</span>
                </span>
              </a>
            ))}
          </Stagger>
        </Block>

        <Block title="Maps">
          <p>
            Maps © <External href={licences.osm.url}>OpenStreetMap contributors</External>, available under the{" "}
            {licences.osm.name}.
          </p>
        </Block>

        <Block title="Typefaces and icons">
          <p>
            Cormorant Garamond and Manrope, both under the <External href={licences.ofl.url}>{licences.ofl.name}</External>, and
            served with this site. Icons from <External href="https://lucide.dev/">Lucide</External>, under the{" "}
            <External href={licences.lucide.url}>{licences.lucide.name}</External>.
          </p>
        </Block>
      </div>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Credits", path: "/credits" },
        ])}
      />
    </>
  );
}
