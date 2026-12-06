"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import { useId, useState } from "react";
import { formatPriceStep } from "@/lib/format";
import { BEDROOM_OPTIONS, PRICE_STEPS } from "@/lib/property-search";
import type { ListingType } from "@/types/property";

/** Compact search that hands off to /properties with the chosen filters in the URL. */
export function QuickSearch({ locations }: { locations: string[] }) {
  const [type, setType] = useState<ListingType>("sale");
  const id = useId();
  return (
    <Form action="/properties" className="rounded-[4px] bg-paper p-6 shadow-[0_30px_80px_-40px_rgba(38,4,26,0.45)] sm:p-8 lg:p-10">
      <fieldset>
        <legend className="sr-only">Buy or rent</legend>
        <div className="inline-flex rounded-full border border-line-strong p-1">
          {(["sale", "rent"] as const).map((value) => (
            <label key={value} className="relative cursor-pointer">
              <input
                type="radio"
                name="type"
                value={value}
                checked={type === value}
                onChange={() => setType(value)}
                className="peer sr-only"
              />
              <span className="block rounded-full px-6 py-2.5 text-[0.75rem] font-semibold tracking-[0.14em] text-ink-soft uppercase transition-colors peer-checked:bg-plum-700 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-plum-600">
                {value === "sale" ? "Buy" : "Rent"}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_auto] lg:items-end">
        <div>
          <label htmlFor={`${id}-location`} className="field-label">
            Location
          </label>
          <input
            id={`${id}-location`}
            name="location"
            list={`${id}-locations`}
            placeholder="Town, street or postcode"
            autoComplete="off"
            className="field-input"
          />
          <datalist id={`${id}-locations`}>
            {locations.map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor={`${id}-beds`} className="field-label">
            Bedrooms
          </label>
          <select id={`${id}-beds`} name="beds" defaultValue="any" className="field-input">
            {BEDROOM_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.value === "any" ? "Any" : o.value === "studio" ? "Studio" : `${o.label} bedrooms`}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-max`} className="field-label">
            Max {type === "sale" ? "price" : "rent"}
          </label>
          <select key={type} id={`${id}-max`} name="maxPrice" defaultValue="" className="field-input">
            <option value="">No maximum</option>
            {PRICE_STEPS[type].map((step) => (
              <option key={step} value={step}>
                {formatPriceStep(step, type)}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex h-[3.0625rem] items-center justify-center gap-2.5 rounded-full bg-plum-700 px-8 text-[0.75rem] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-plum-800 sm:col-span-2 lg:col-span-1"
        >
          <Search aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          Search
        </button>
      </div>
    </Form>
  );
}
