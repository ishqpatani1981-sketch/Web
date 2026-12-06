import { Bath, BedDouble, Sofa } from "lucide-react";
import { cn } from "@/lib/cn";
import { plural } from "@/lib/format";
import { isStudio } from "@/lib/property-search";
import type { Property } from "@/types/property";

/** Bedrooms, bathrooms and receptions as published; unknown counts are simply left out. */
export function RoomFacts({
  property,
  className,
}: {
  property: Pick<Property, "bedrooms" | "bathrooms" | "receptions" | "propertyType">;
  className?: string;
}) {
  const items: Array<{ icon: typeof BedDouble; value: string; label: string }> = [];
  if (isStudio(property)) items.push({ icon: BedDouble, value: "Studio", label: "Studio" });
  else if (property.bedrooms) items.push({ icon: BedDouble, value: String(property.bedrooms), label: plural(property.bedrooms, "bedroom") });
  if (property.bathrooms) items.push({ icon: Bath, value: String(property.bathrooms), label: plural(property.bathrooms, "bathroom") });
  if (property.receptions) items.push({ icon: Sofa, value: String(property.receptions), label: plural(property.receptions, "reception room") });
  if (items.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.8125rem] text-ink-soft", className)}>
      {items.map(({ icon: Icon, value, label }) => (
        <li key={label} className="inline-flex items-center gap-2" title={label}>
          <Icon aria-hidden="true" className="h-4 w-4 text-plum-500" strokeWidth={1.5} />
          <span aria-hidden="true" className="tabular">
            {value}
          </span>
          <span className="sr-only">{label}</span>
        </li>
      ))}
    </ul>
  );
}
