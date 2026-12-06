import { ArrowUpRight, MapPin } from "lucide-react";

/**
 * OpenStreetMap embed (no API key needed) centred on the position the agent
 * published for the listing. That position is approximate, and the page says so.
 */
export function LocationMap({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const dLat = 0.0065;
  const dLng = 0.011;
  const bbox = [lng - dLng, lat - dLat, lng + dLng, lat + dLat].map((n) => n.toFixed(6)).join(",");
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(6)},${lng.toFixed(6)}`;
  const larger = `https://www.openstreetmap.org/?mlat=${lat.toFixed(6)}&mlon=${lng.toFixed(6)}#map=16/${lat.toFixed(5)}/${lng.toFixed(5)}`;
  const directions = `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
  return (
    <figure>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[2px] border border-line bg-sand sm:aspect-[16/9]">
        <iframe
          title={`Map showing the approximate location of ${label}`}
          src={embed}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0 grayscale-[35%]"
        />
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[0.8125rem] text-ink-faint">
        <span className="inline-flex items-center gap-1.5">
          <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-plum-500" strokeWidth={1.75} />
          Approximate location, as published by the agent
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
