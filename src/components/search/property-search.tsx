"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, Search, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { RiseText } from "@/components/motion/rise-text";
import { LUXE } from "@/components/motion/section-reveal";
import { PropertyCard } from "@/components/property/property-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatPriceStep, plural } from "@/lib/format";
import {
  BEDROOM_OPTIONS,
  CATEGORY_OPTIONS,
  LISTING_TYPE_OPTIONS,
  PRICE_STEPS,
  SORT_OPTIONS,
  countActiveFilters,
  parseSearchParams,
  searchHref,
  searchProperties,
  statusOptions,
  type ListingTypeFilter,
  type SearchFilters,
} from "@/lib/property-search";
import type { ListingType, PropertyCardData } from "@/types/property";

const FORM_ID = "property-search";
const GRID_SIZES = "(min-width: 1280px) 29vw, (min-width: 640px) 45vw, 92vw";
const LOCATION_MAX = 80;

const HEADINGS: Record<ListingTypeFilter, string> = {
  all: "Homes for sale *and to rent*",
  sale: "Homes *for sale*",
  rent: "Homes *to rent*",
};

const BEDROOM_LABELS: Record<string, string> = { any: "Any", studio: "Studio" };

export interface SearchCounts {
  sale: { total: number; available: number };
  rent: { total: number; available: number };
}

/** Price steps for a select, plus the current value if it came from a link and isn't a step. */
function priceSteps(type: ListingType, current: number | null): number[] {
  const steps = [...PRICE_STEPS[type]];
  if (current !== null && !steps.includes(current)) steps.push(current);
  return steps.sort((a, b) => a - b);
}

function intro(type: ListingTypeFilter, counts: SearchCounts): string {
  if (type === "sale") return `${plural(counts.sale.available, "home")} available to buy now, plus recent sales.`;
  if (type === "rent") return `${plural(counts.rent.available, "home")} available to rent now, plus recently let.`;
  return `${counts.sale.available} for sale and ${counts.rent.available} to rent right now, plus recently agreed sales and lets.`;
}

/**
 * Search and results for /properties.
 *
 * The URL is the single source of truth: every control writes its value to the query
 * string (history.replaceState, so no server round trip) and the results are derived
 * from it. Links, the back button and a page refresh therefore always show the same
 * results. The server renders the same component for the requested URL, so results
 * are in the HTML and the form still works as a plain GET form without JavaScript.
 */
export function PropertySearch({
  cards,
  locations,
  counts,
  updated,
}: {
  cards: PropertyCardData[];
  locations: string[];
  counts: SearchCounts;
  /** e.g. "6 December 2026" */
  updated: string;
}) {
  const params = useSearchParams();
  const filters = useMemo(() => parseSearchParams(params), [params]);
  const result = useMemo(() => searchProperties(cards, filters), [cards, filters]);
  const activeFilters = countActiveFilters(filters);
  const hiddenFilters = [filters.minPrice, filters.maxPrice].filter((v) => v !== null).length +
    Number(filters.beds !== "any") + Number(filters.category !== "all") + Number(filters.status !== "all");
  const id = useId();

  const [filtersOpen, setFiltersOpen] = useState(false);

  /** Write a change to the URL; the results follow. Any change except "Show more" starts again at page 1. */
  const apply = useCallback((patch: Partial<SearchFilters>) => {
    const current = parseSearchParams(new URLSearchParams(window.location.search));
    const next: SearchFilters = { ...current, ...patch, page: patch.page ?? 1 };
    if (patch.type !== undefined && patch.type !== current.type) {
      // Sale prices and monthly rents are different scales, so a price range doesn't carry over.
      next.minPrice = null;
      next.maxPrice = null;
    }
    if (next.minPrice !== null && next.maxPrice !== null && next.minPrice > next.maxPrice) {
      if ("minPrice" in patch) next.maxPrice = null;
      else next.minPrice = null;
    }
    window.history.replaceState(null, "", searchHref(next));
  }, []);

  /* Location: typed text is held locally and written to the URL after a short pause. */
  const [draft, setDraft] = useState<{ base: string; value: string } | null>(null);
  const locationValue = draft && draft.base === filters.location ? draft.value : filters.location;
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const commitLocation = useCallback(
    (value: string) => {
      window.clearTimeout(timer.current);
      const clean = value.replace(/\s+/g, " ").trim().slice(0, LOCATION_MAX);
      setDraft({ base: clean, value });
      apply({ location: clean });
    },
    [apply],
  );

  const onLocationChange = (value: string) => {
    setDraft({ base: filters.location, value });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => commitLocation(value), 450);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    commitLocation(locationValue);
  };

  const clearFilters = () => {
    window.clearTimeout(timer.current);
    setDraft(null);
    apply({ location: "", minPrice: null, maxPrice: null, beds: "any", category: "all", status: "all" });
  };

  /* "Show more": move focus to the first newly shown property so keyboard users carry on from there. */
  const list = useRef<HTMLUListElement>(null);
  const focusFrom = useRef<number | null>(null);
  const showMore = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    focusFrom.current = result.items.length;
    apply({ page: filters.page + 1 });
  };
  useEffect(() => {
    const from = focusFrom.current;
    if (from === null || result.items.length <= from) return;
    focusFrom.current = null;
    list.current?.children[from]?.querySelector<HTMLElement>("a[href]")?.focus();
  }, [result.items.length]);

  const priceType: ListingType | null = filters.type === "all" ? null : filters.type;
  const priceNoun = priceType === "rent" ? "rent" : "price";

  return (
    <>
      <header className="container-page pt-[calc(var(--header-h)+2.5rem)] pb-8 sm:pt-[calc(var(--header-h)+3.25rem)] lg:pb-12">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Properties" }]} className="mb-6 lg:mb-8" />
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <RiseText key={filters.type} as="h1" text={HEADINGS[filters.type]} className="text-display-lg lg:col-span-8" />
          <p className="animate-fade-up max-w-md text-[1.0625rem] leading-relaxed text-ink-soft [animation-delay:0.35s] lg:col-span-4 lg:justify-self-end">
            {intro(filters.type, counts)}{" "}
            <span className="text-ink-faint">Listings updated {updated}.</span>
          </p>
        </div>
      </header>

      <div className="container-page">
        <form
          id={FORM_ID}
          action="/properties"
          method="get"
          role="search"
          aria-label="Property search"
          onSubmit={onSubmit}
          className="animate-fade-up rounded-[4px] border border-line bg-paper p-5 shadow-[0_24px_60px_-40px_rgba(38,4,26,0.35)] [animation-delay:0.45s] sm:p-7"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end">
            <fieldset className="shrink-0">
              <legend className="field-label">Buy or rent</legend>
              <div className="inline-flex rounded-full border border-line-strong p-1">
                {LISTING_TYPE_OPTIONS.map((option) => (
                  <label key={option.value} className="relative cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value={option.value}
                      checked={filters.type === option.value}
                      onChange={() => apply({ type: option.value })}
                      className="peer sr-only"
                    />
                    <span className="block rounded-full px-5 py-2.5 text-[0.75rem] font-semibold tracking-[0.14em] text-ink-soft uppercase transition-colors duration-300 peer-checked:bg-plum-700 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-plum-600 hover:text-ink peer-checked:hover:text-white sm:px-6">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="min-w-0 flex-1">
              <label htmlFor={`${id}-location`} className="field-label">
                Location
              </label>
              <div className="relative">
                <input
                  id={`${id}-location`}
                  name="location"
                  type="search"
                  list={`${id}-locations`}
                  value={locationValue}
                  onChange={(e) => onLocationChange(e.target.value)}
                  onBlur={() => {
                    if (locationValue.trim() !== filters.location) commitLocation(locationValue);
                  }}
                  maxLength={LOCATION_MAX}
                  placeholder="Town, street or postcode"
                  autoComplete="off"
                  enterKeyHint="search"
                  className="field-input pr-14"
                />
                <datalist id={`${id}-locations`}>
                  {locations.map((l) => (
                    <option key={l} value={l} />
                  ))}
                </datalist>
                <button
                  type="submit"
                  className="absolute top-1/2 right-1.5 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-plum-700 text-white transition-colors hover:bg-plum-800"
                >
                  <Search aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                  <span className="sr-only">Search</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
              aria-controls={`${id}-filters`}
              className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-line-strong px-6 text-[0.75rem] font-semibold tracking-[0.14em] text-ink uppercase transition-colors hover:border-plum-700 hover:text-plum-700 lg:hidden"
            >
              <SlidersHorizontal aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {filtersOpen ? "Hide filters" : "More filters"}
              {hiddenFilters > 0 ? (
                <span className="tabular inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-plum-700 px-1.5 text-[0.6875rem] tracking-normal text-white">
                  {hiddenFilters}
                  <span className="sr-only"> active</span>
                </span>
              ) : null}
            </button>
          </div>

          <div
            id={`${id}-filters`}
            className={cn("mt-5 gap-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid lg:grid-cols-5", filtersOpen ? "grid" : "hidden")}
          >
            <div>
              <label htmlFor={`${id}-min`} className="field-label">
                Min {priceNoun}
              </label>
              <select
                id={`${id}-min`}
                name="minPrice"
                value={filters.minPrice ?? ""}
                onChange={(e) => apply({ minPrice: e.target.value ? Number(e.target.value) : null })}
                disabled={!priceType}
                aria-describedby={priceType ? undefined : `${id}-price-hint`}
                className="field-input"
              >
                <option value="">No min</option>
                {priceType
                  ? priceSteps(priceType, filters.minPrice).map((step) => (
                      <option key={step} value={step} disabled={filters.maxPrice !== null && step > filters.maxPrice}>
                        {formatPriceStep(step, priceType)}
                      </option>
                    ))
                  : null}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-max`} className="field-label">
                Max {priceNoun}
              </label>
              <select
                id={`${id}-max`}
                name="maxPrice"
                value={filters.maxPrice ?? ""}
                onChange={(e) => apply({ maxPrice: e.target.value ? Number(e.target.value) : null })}
                disabled={!priceType}
                aria-describedby={priceType ? undefined : `${id}-price-hint`}
                className="field-input"
              >
                <option value="">No max</option>
                {priceType
                  ? priceSteps(priceType, filters.maxPrice).map((step) => (
                      <option key={step} value={step} disabled={filters.minPrice !== null && step < filters.minPrice}>
                        {formatPriceStep(step, priceType)}
                      </option>
                    ))
                  : null}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-beds`} className="field-label">
                Bedrooms
              </label>
              <select
                id={`${id}-beds`}
                name="beds"
                value={filters.beds}
                onChange={(e) => apply({ beds: e.target.value as SearchFilters["beds"] })}
                className="field-input"
              >
                {BEDROOM_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {BEDROOM_LABELS[o.value] ?? `${o.label} bedrooms`}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-category`} className="field-label">
                Property type
              </label>
              <select
                id={`${id}-category`}
                name="category"
                value={filters.category}
                onChange={(e) => apply({ category: e.target.value as SearchFilters["category"] })}
                className="field-input"
              >
                {CATEGORY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-status`} className="field-label">
                Availability
              </label>
              <select
                id={`${id}-status`}
                name="status"
                value={filters.status}
                onChange={(e) => apply({ status: e.target.value as SearchFilters["status"] })}
                className="field-input"
              >
                {statusOptions(filters.type).map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            {!priceType ? (
              <p id={`${id}-price-hint`} className="text-[0.8125rem] text-ink-faint sm:col-span-2 lg:col-span-5">
                Choose Buy or Rent to set a price range: sale prices and monthly rents can&rsquo;t be compared.
              </p>
            ) : null}
          </div>
          <noscript>
            <button type="submit" className={buttonClasses({ className: "mt-5" })}>
              Update results
            </button>
          </noscript>
        </form>
      </div>

      <section aria-labelledby={`${id}-results`} className="container-page pt-12 pb-24 lg:pt-16 lg:pb-32">
        <h2 id={`${id}-results`} className="sr-only">
          Results
        </h2>
        <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
          <p role="status" className="text-[0.9375rem] text-ink-soft">
            <span className="font-display tabular text-[2rem] leading-none text-ink">{result.total}</span>{" "}
            {result.total === 1 ? "property" : "properties"}
            {result.total > result.items.length ? <span className="text-ink-faint"> · showing {result.items.length}</span> : null}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {activeFilters > 0 ? (
              <button
                type="button"
                onClick={clearFilters}
                className="link-underline pb-0.5 text-[0.75rem] font-semibold tracking-[0.14em] text-plum-700 uppercase"
              >
                Clear {activeFilters === 1 ? "filter" : `${activeFilters} filters`}
              </button>
            ) : null}
            <div className="flex items-center gap-3">
              <label htmlFor={`${id}-sort`} className="text-[0.8125rem] whitespace-nowrap text-ink-soft">
                Sort by
              </label>
              <select
                id={`${id}-sort`}
                name="sort"
                form={FORM_ID}
                value={filters.sort}
                onChange={(e) => apply({ sort: e.target.value as SearchFilters["sort"] })}
                className="field-input w-auto py-2.5! text-[0.9375rem]"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {result.excludedForMissingPrice > 0 || result.excludedForMissingBedrooms > 0 ? (
          <div className="mt-5 space-y-1.5 text-[0.875rem] text-ink-soft">
            {result.excludedForMissingPrice > 0 ? (
              <p>
                {plural(result.excludedForMissingPrice, "listing")} without a published price{" "}
                {result.excludedForMissingPrice === 1 ? "is" : "are"} not shown while a price range is set.{" "}
                <button
                  type="button"
                  onClick={() => apply({ minPrice: null, maxPrice: null })}
                  className="font-semibold text-plum-700 underline decoration-plum-300 underline-offset-4"
                >
                  Clear price
                </button>
              </p>
            ) : null}
            {result.excludedForMissingBedrooms > 0 ? (
              <p>
                {plural(result.excludedForMissingBedrooms, "listing")} that {result.excludedForMissingBedrooms === 1 ? "doesn't" : "don't"}{" "}
                state the number of bedrooms {result.excludedForMissingBedrooms === 1 ? "is" : "are"} not shown while a bedroom filter is set.
              </p>
            ) : null}
          </div>
        ) : null}

        {result.total === 0 ? (
          <div className="mx-auto max-w-xl py-24 text-center lg:py-32">
            <p className="text-display-sm text-ink">No properties match your search</p>
            <p className="mt-4 text-ink-soft">
              Try a wider price range, fewer bedrooms or another area. If you can&rsquo;t find what you&rsquo;re looking for, our
              team is happy to talk it through.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {activeFilters > 0 ? (
                <button type="button" onClick={clearFilters} className={buttonClasses({ variant: "primary" })}>
                  Clear filters
                </button>
              ) : null}
              <ButtonLink href="/contact" variant="outline">
                Contact the team
              </ButtonLink>
            </div>
          </div>
        ) : (
          <ul ref={list} className="relative mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-14 xl:grid-cols-3 xl:gap-x-10">
            <AnimatePresence mode="popLayout" initial={false}>
              {result.items.map((property, i) => (
                <motion.li
                  key={property.id}
                  layout="position"
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.7, ease: LUXE, delay: Math.min(i % 12, 6) * 0.04 }}
                >
                  <PropertyCard property={property} headingLevel="h3" sizes={GRID_SIZES} preload={i === 0} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}

        {result.hasMore ? (
          <div className="mt-16 flex flex-col items-center gap-5 lg:mt-20">
            <div aria-hidden="true" className="h-px w-48 overflow-hidden bg-line">
              <div
                className="h-full bg-plum-600 transition-[width] duration-700 ease-[var(--ease-luxe)]"
                style={{ width: `${(result.items.length / result.total) * 100}%` }}
              />
            </div>
            <p className="text-[0.8125rem] text-ink-faint">
              Showing {result.items.length} of {result.total}
            </p>
            <a
              href={searchHref({ ...filters, page: filters.page + 1 })}
              onClick={showMore}
              className={buttonClasses({ variant: "outline", size: "lg" })}
            >
              <span>Show more properties</span>
              <ArrowDown aria-hidden="true" className="-mr-1 h-4 w-4" strokeWidth={1.75} />
            </a>
          </div>
        ) : null}
      </section>
    </>
  );
}
