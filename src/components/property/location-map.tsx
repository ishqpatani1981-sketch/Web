import { ArrowUpRight, MapPin } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * OpenStreetMap embed (no API key needed) centred on a published position. For
 * listings that position is approximate, and the default caption says so.
 */
export function LocationMap({
  lat,
  lng,
  label,
  title = `Map showing the approximate location of ${label}`,
  caption = "Approximate location, as published by the agent",
  zoom = 1,
  frameClassName = "aspect-[4/3] sm:aspect-[16/9]",
}: {
  lat: number;
  lng: number;
  label: string;
  title?: string;
  caption?: string;
  /** Above 1 shows a closer view. */
  zoom?: number;
  /** Sizing for the map frame. */
  frameClassName?: string;
}) {
  const dLat = 0.0065 / zoom;
  const dLng = 0.011 / zoom;
  const bbox = [lng - dLng, lat - dLat, lng + dLng, lat + dLat].map((n) => n.toFixed(6)).join(",");
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(6)},${lng.toFixed(6)}`;
  const larger = `https://www.openstreetmap.org/?mlat=${lat.toFixed(6)}&mlon=${lng.toFixed(6)}#map=16/${lat.toFixed(5)}/${lng.toFixed(5)}`;
  const directions = `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
  return (
    <figure>
      <div className={cn("relative overflow-hidden rounded-[2px] border border-line bg-sand", frameClassName)}>
        <iframe
          title={title}
          src={embed}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0 grayscale-[35%]"
        />
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[0.8125rem] text-ink-faint">
        <span className="inline-flex items-center gap-1.5">
          <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-plum-500" strokeWidth={1.75} />
          {caption}
        </span>
        <span className="flex gap-5">
          <a href={larger} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-plum-700 hover:text-plum-900">
            Larger map
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a href={directions} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-plum-700 hover:text-plum-900">
            Google Maps
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </span>
      </figcaption>
    </figure>
  );
}
