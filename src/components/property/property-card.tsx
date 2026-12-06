import { Camera, LayoutPanelTop } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { listingTypeLabel } from "@/lib/format";
import type { PropertyCardData } from "@/types/property";
import { Price } from "./price";
import { RoomFacts } from "./room-facts";
import { StatusBadge } from "./status-badge";

export const CARD_SIZES = "(min-width: 1280px) 29vw, (min-width: 768px) 45vw, 92vw";

export function PropertyCard({
  property,
  sizes = CARD_SIZES,
  preload = false,
  headingLevel = "h3",
  className,
}: {
  property: PropertyCardData;
  sizes?: string;
  preload?: boolean;
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  const image = property.images[0];
  const Heading = headingLevel;
  return (
    <article className={cn("group/card relative flex flex-col", className)}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[2px] bg-sand">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          preload={preload}
          placeholder={image.blurDataURL as `data:image/${string}`}
          className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-luxe)] group-hover/card:scale-[1.045]"
        />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/35 to-transparent opacity-80" />
        <StatusBadge property={property} className="absolute top-4 left-4" />
        <div className="absolute right-4 bottom-3.5 flex items-center gap-3 text-[0.6875rem] font-medium tracking-[0.08em] text-white">
          {property.hasFloorplan ? (
            <span className="inline-flex items-center gap-1.5" title="Floorplan available">
              <LayoutPanelTop aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="sr-only">Floorplan available</span>
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5">
            <Camera aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="tabular">{property.imageCount}</span>
            <span className="sr-only">photos</span>
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col pt-5">
        <p className="eyebrow text-ink-faint">
          {listingTypeLabel(property.listingType)} <span aria-hidden="true">·</span> {property.propertyType}
        </p>
        <Price label={property.priceLabel} qualifier={property.priceQualifier} className="mt-3" />
        <Heading className="mt-3 text-[0.9375rem] leading-snug font-medium text-ink">
          <Link
            href={`/properties/${property.slug}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none [&:focus-visible]:after:outline-2 [&:focus-visible]:after:outline-offset-4 [&:focus-visible]:after:outline-plum-600"
          >
            {property.title}
            <span className="sr-only">, {property.location.displayAddress}</span>
          </Link>
        </Heading>
        <p className="mt-1 text-[0.875rem] text-ink-soft">{property.location.displayAddress}</p>
        <RoomFacts property={property} className="mt-4 border-t border-line pt-4" />
      </div>
    </article>
  );
}
