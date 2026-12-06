/**
 * Company facts used across the site.
 *
 * Every value here was taken from the agent's current website (majorestate.com) or
 * the documents it publishes, in December 2026. Where its pages disagree (years of
 * experience: 25 / 32 / 35; landlords: 400 / 450) the conservative figure is used.
 */

type SiteEnv = Partial<
  Record<"NEXT_PUBLIC_SITE_URL" | "VERCEL_ENV" | "VERCEL_PROJECT_PRODUCTION_URL" | "VERCEL_BRANCH_URL" | "VERCEL_URL", string>
>;

const processEnv: SiteEnv = {
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  VERCEL_ENV: process.env.VERCEL_ENV,
  VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  VERCEL_BRANCH_URL: process.env.VERCEL_BRANCH_URL,
  VERCEL_URL: process.env.VERCEL_URL,
};

/**
 * The site's public address, for canonical links, the sitemap and share images.
 * Set NEXT_PUBLIC_SITE_URL to the real domain at launch. Until then a Vercel
 * production build uses the project's production domain, and a preview uses its
 * own deployment URL so links and images resolve there.
 */
export function resolveSiteUrl(env: SiteEnv = processEnv): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = env.VERCEL_ENV === "production" ? env.VERCEL_PROJECT_PRODUCTION_URL : (env.VERCEL_BRANCH_URL ?? env.VERCEL_URL);
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

/**
 * Whether search engines may index the site: only once NEXT_PUBLIC_SITE_URL names
 * its real domain, and never on a preview deployment. This keeps a test or
 * staging copy from competing with the live site for the same listings.
 */
export function isIndexable(env: SiteEnv = processEnv): boolean {
  return Boolean(env.NEXT_PUBLIC_SITE_URL?.trim()) && (env.VERCEL_ENV ?? "production") === "production";
}

export const indexable = isIndexable();

export const site = {
  name: "Major Estates",
  legalName: "Major Estates Harrow Limited",
  tagline: "Independent estate and letting agents in Harrow",
  url: resolveSiteUrl(),
  description:
    "Major Estates is an independent estate and letting agent on Wealdstone High Street, Harrow, offering sales, lettings, property management, free valuations and independent mortgage advice.",
  experience: "over 30 years",
  landlords: "over 400",
} as const;

export const contact = {
  phone: "020 8424 8686",
  phoneHref: "tel:+442084248686",
  address: {
    street: "77 High Street",
    locality: "Wealdstone",
    town: "Harrow",
    county: "Middlesex",
    postcode: "HA3 5DQ",
    country: "GB",
  },
  /** Office position taken from the map on the agent's contact page. */
  geo: { lat: 51.596012, lng: -0.337669 },
  emails: {
    sales: "sales@majorestate.com",
    lettings: "lettings@majorestate.com",
    mortgages: "mortgage@majorestate.com",
    dataProtection: "gm@majorestate.com",
  },
  hours: [
    { days: "Monday to Friday", opens: "09:00", closes: "18:00", schema: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] },
    { days: "Saturday", opens: "09:00", closes: "16:00", schema: ["Saturday"] },
    { days: "Sunday", opens: null, closes: null, schema: [] },
  ],
} as const;

export const addressLines = [
  contact.address.street,
  contact.address.locality,
  `${contact.address.town}, ${contact.address.county}`,
  contact.address.postcode,
];

export const company = {
  agency: { name: "Major Estates Harrow Limited", tradingAs: "Major Estates", number: "08980231" },
  financial: {
    name: "Major Estates Financial Services Limited",
    number: "03566313",
    fcaNumber: "304176",
    adviser: { name: "Dinesh Shonchhatra", role: "Independent, whole-of-market mortgage adviser", mobile: "07956 810647", mobileHref: "tel:+447956810647" },
  },
  cmpSchemeRef: "C0013006",
} as const;

export const memberships = [
  { name: "The Property Ombudsman", short: "TPO", url: "https://www.tpos.co.uk/" },
  { name: "Propertymark ARLA", short: "ARLA", url: "https://www.propertymark.co.uk/" },
  { name: "Propertymark NAEA", short: "NAEA", url: "https://www.propertymark.co.uk/" },
  { name: "Tenancy Deposit Scheme", short: "TDS", url: "https://www.tenancydepositscheme.com/" },
  { name: "Client Money Protection", short: "CMP", url: "/documents/client-money-protection-certificate.pdf" },
] as const;

export const socials = [
  { name: "Facebook", url: "https://www.facebook.com/MAJOR-Estates-Harrow-LTD-1707823092868531/" },
  { name: "X (Twitter)", url: "https://twitter.com/MAJORESTATES" },
  { name: "LinkedIn", url: "https://www.linkedin.com/company-beta/24772611/" },
  { name: "YouTube", url: "https://www.youtube.com/channel/UCqV7CMLr9vDxk21xcAPrGYg" },
] as const;

export const documents = {
  tenantFees: "/documents/tenant-fees.pdf",
  landlordFees: "/documents/landlord-fees.pdf",
  cmpCertificate: "/documents/client-money-protection-certificate.pdf",
  complaints: "/documents/complaints-procedure.pdf",
} as const;

export const mainNav = [
  { label: "Buy", href: "/properties?type=sale" },
  { label: "Rent", href: "/properties?type=rent" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}
