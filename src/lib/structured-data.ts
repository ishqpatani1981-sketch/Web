import type { Property } from "@/types/property";
import { largeVariant } from "./media";
import { absoluteUrl, company, contact, site, socials } from "./site";

const ORG_ID = "/#organization";

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": absoluteUrl(ORG_ID),
    name: site.name,
    legalName: company.agency.name,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/brand/major-logo.png"),
    image: absoluteUrl("/brand/major-logo.png"),
    description: site.description,
    telephone: "+44 20 8424 8686",
    email: contact.emails.sales,
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.address.street,
      addressLocality: `${contact.address.locality}, ${contact.address.town}`,
      addressRegion: contact.address.county,
      postalCode: contact.address.postcode,
      addressCountry: contact.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: contact.geo.lat, longitude: contact.geo.lng },
    openingHoursSpecification: contact.hours
      .filter((h) => h.opens)
      .map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.schema, opens: h.opens, closes: h.closes })),
    sameAs: socials.map((s) => s.url),
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** A listing as schema.org RealEstateListing with the home as its subject. Only published facts are included. */
export function listingJsonLd(p: Property) {
  const url = absoluteUrl(`/properties/${p.slug}`);
  const residence = p.category === "flat" ? "Apartment" : p.category === "commercial" ? "Place" : "SingleFamilyResidence";
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "@id": url,
    url,
    name: `${p.title}, ${p.location.displayAddress}`,
    description: p.summary,
    image: p.images.slice(0, 6).map((img) => absoluteUrl(largeVariant(img).url)),
    provider: { "@id": absoluteUrl(ORG_ID) },
    offers: p.price
      ? {
          "@type": "Offer",
          price: p.price,
          priceCurrency: "GBP",
          businessFunction: p.listingType === "rent" ? "http://purl.org/goodrelations/v1#LeaseOut" : "http://purl.org/goodrelations/v1#Sell",
          availability:
            p.status === "for-sale" || p.status === "to-rent"
              ? "https://schema.org/InStock"
              : p.status === "under-offer" || p.status === "sold-stc"
                ? "https://schema.org/LimitedAvailability"
                : "https://schema.org/SoldOut",
          ...(p.listingType === "rent"
            ? { priceSpecification: { "@type": "UnitPriceSpecification", price: p.price, priceCurrency: "GBP", unitCode: "MON" } }
            : {}),
        }
      : undefined,
    about: {
      "@type": residence,
      name: p.location.displayAddress,
      address: {
        "@type": "PostalAddress",
        streetAddress: p.location.displayAddress,
        addressLocality: p.location.town ?? undefined,
        postalCode: p.location.postcodeDistrict ?? undefined,
        addressCountry: "GB",
      },
      ...(p.bedrooms !== null ? { numberOfBedrooms: p.bedrooms } : {}),
      ...(p.bathrooms !== null ? { numberOfBathroomsTotal: p.bathrooms } : {}),
      ...(p.location.lat !== null && p.location.lng !== null
        ? { geo: { "@type": "GeoCoordinates", latitude: p.location.lat, longitude: p.location.lng } }
        : {}),
    },
  };
}
