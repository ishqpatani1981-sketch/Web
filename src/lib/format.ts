import type { ListingType, Property, PropertyStatus } from "@/types/property";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

/** "£450,000" */
export function formatPrice(amount: number): string {
  return gbp.format(amount);
}

/** Compact labels for price selects: "£450k", "£1.25m", "£1,750 pcm". */
export function formatPriceStep(amount: number, listingType: ListingType): string {
  if (listingType === "rent") return `${gbp.format(amount)} pcm`;
  if (amount >= 1_000_000) return `£${Number((amount / 1_000_000).toFixed(2))}m`;
  if (amount >= 1_000) return `£${Number((amount / 1_000).toFixed(1))}k`;
  return gbp.format(amount);
}

/**
 * Split a published price such as "£1,700 PCM" into its amount and period so the
 * period can be set in smaller type. The wording itself is not changed.
 */
export function splitPriceLabel(label: string): { amount: string; period: string | null } {
  const match = /^(.*?\d)\s*(pcm|pw|per (?:calendar )?month|per week|pa|per annum)$/i.exec(label.trim());
  if (!match) return { amount: label.trim(), period: null };
  return { amount: match[1], period: match[2] };
}

export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

/** Short facts line for cards, e.g. ["3 bedrooms", "1 bathroom"]. Unknown counts are left out. */
export function roomFacts(p: Pick<Property, "bedrooms" | "bathrooms" | "receptions">): string[] {
  const facts: string[] = [];
  if (p.bedrooms !== null && p.bedrooms > 0) facts.push(plural(p.bedrooms, "bedroom"));
  if (p.bathrooms !== null && p.bathrooms > 0) facts.push(plural(p.bathrooms, "bathroom"));
  if (p.receptions !== null && p.receptions > 0) facts.push(plural(p.receptions, "reception"));
  return facts;
}

export type StatusTone = "available" | "pending" | "closed";

export function statusTone(status: PropertyStatus): StatusTone {
  if (status === "for-sale" || status === "to-rent") return "available";
  if (status === "under-offer" || status === "sold-stc") return "pending";
  return "closed";
}

/** Badge wording: the agent's own label, e.g. "Reduced", "Sold Subject to Contract" shortened to "Sold STC". */
export function statusBadge(p: Pick<Property, "statusLabel">): string {
  return p.statusLabel.replace(/^sold subject to contract$/i, "Sold STC");
}

export function listingTypeLabel(type: ListingType): string {
  return type === "sale" ? "For sale" : "To rent";
}
