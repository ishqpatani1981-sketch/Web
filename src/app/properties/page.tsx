import type { Metadata } from "next";
import { Suspense } from "react";
import { PropertySearch } from "@/components/search/property-search";
import { SearchSkeleton } from "@/components/search/search-skeleton";
import { JsonLd } from "@/components/seo/json-ld";
import { getAllProperties, getAvailability, getLocationSuggestions, listingsUpdatedLabel, toCardData } from "@/data/properties";
import { parseSearchParams } from "@/lib/property-search";
import { breadcrumbJsonLd } from "@/lib/structured-data";

const cards = getAllProperties().map((p) => toCardData(p));

const TITLES = {
  all: "Property for sale and to rent in Harrow",
  sale: "Property for sale in Harrow",
  rent: "Property to rent in Harrow",
} as const;

export async function generateMetadata({ searchParams }: PageProps<"/properties">): Promise<Metadata> {
  const { type } = parseSearchParams(await searchParams);
  const { sale, rent } = getAvailability();
  const description =
    type === "sale"
      ? `${sale.available} homes for sale now with Major Estates in Harrow, Wealdstone and the surrounding areas, with photos, floorplans and full details.`
      : type === "rent"
        ? `${rent.available} homes to rent now with Major Estates in Harrow, Wealdstone and the surrounding areas, with photos, floorplans and full details.`
        : `Search ${sale.available} homes for sale and ${rent.available} to rent with Major Estates, independent estate and letting agents in Harrow.`;
  // Filtered views share the canonical URL of their Buy / Rent listing.
  const canonical = type === "all" ? "/properties" : `/properties?type=${type}`;
  return {
    title: TITLES[type],
    description,
    alternates: { canonical },
    openGraph: { title: TITLES[type], description, url: canonical },
  };
}

export default function PropertiesPage({ searchParams }: PageProps<"/properties">) {
  return (
    <>
      <Suspense fallback={<SearchSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Properties", path: "/properties" },
        ])}
      />
    </>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/properties">, "searchParams">) {
  // Reading the query renders this part per request, so the matching listings are in the HTML
  // (the client component then filters instantly as visitors change the search).
  await searchParams;
  const { sale, rent } = getAvailability();
  return <PropertySearch cards={cards} locations={getLocationSuggestions()} counts={{ sale, rent }} updated={listingsUpdatedLabel} />;
}
