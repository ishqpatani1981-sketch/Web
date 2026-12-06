/**
 * Services, written from the agent's own Sales, Lettings, Mortgages, Valuation and
 * About pages (majorestate.com, December 2026). No service, fee or claim here goes
 * beyond what those pages say.
 */
import type { StockName } from "@/data/stock";

export interface Service {
  id: "selling" | "buying" | "lettings" | "property-management" | "valuations" | "mortgages";
  title: string;
  /** One line for lists. */
  summary: string;
  /** Paragraphs for the services page. */
  body: string[];
  /** What is included, for the services page. */
  includes?: string[];
  image: StockName;
  cta: { label: string; href: string };
}

export const services: Service[] = [
  {
    id: "selling",
    title: "Selling",
    summary: "A personal touch from free consultation to completion, focused on a smooth sale and the best value for your property.",
    body: [
      "Your property is a valuable asset, so its sale deserves careful planning. Talking to and working with the right people helps the process go smoothly and maximise the value of your property.",
      "Our ‘personal touch’ ethos starts at the outset: you have a dedicated property expert working with you, and for you, every step of the way.",
    ],
    includes: [
      "Free, no obligation market valuation",
      "Professional property particulars, prepared with you",
      "Marketing in the local press, on our website and on Rightmove, Zoopla and Prime Location",
      "Presenting your property and conducting viewings",
      "Regular feedback after viewings",
      "Liaising with solicitors through to completion",
    ],
    image: "modern-home-dusk",
    cta: { label: "Book a sales valuation", href: "/valuation?service=sales" },
  },
  {
    id: "buying",
    title: "Buying",
    summary: "Homes for sale across Harrow and the surrounding areas, with independent mortgage advice under the same roof.",
    body: [
      "Our team is ready to help you find your ideal property to buy, from first homes to buy-to-let investments.",
      "Our in-house mortgage adviser is independent and looks across the whole of the market, so you can arrange viewings and finance with people who already know the property and the area.",
    ],
    includes: [
      "Current homes for sale, with photographs and full details (and floorplans where available)",
      "Viewings arranged with the team",
      "Independent, whole-of-market mortgage advice in the same office",
      "First-time buyer and buy-to-let mortgages",
    ],
    image: "interior-open",
    cta: { label: "View homes for sale", href: "/properties?type=sale" },
  },
  {
    id: "lettings",
    title: "Lettings",
    summary: "Residential lettings for landlords and tenants, from tenant find to full management, with a professional and personal service.",
    body: [
      "Landlords can choose the level of service that suits them: tenant find, tenant find with rent collection, or full management, at competitive rates starting from 5%.*",
      "For tenants, we always have varied properties on our books, from studios to five-bedroom homes, across a range of budgets.",
    ],
    includes: [
      "Free valuation and market appraisal",
      "Marketing your property and sourcing tenants",
      "Full reference checks for all tenants",
      "Managing viewings and feedback, and negotiating the rent",
      "Deposit protection with the Government approved Tenancy Deposit Scheme",
      "Drawing up agreements",
    ],
    image: "london-flat",
    cta: { label: "Book a lettings valuation", href: "/valuation?service=lettings" },
  },
  {
    id: "property-management",
    title: "Property management",
    summary: "Day-to-day management for landlords, trusted by over 400 landlords who rent and manage their properties with us.",
    body: [
      "We give landlords peace of mind by handling and arranging matters to their requirements, from collecting rent to coordinating maintenance.",
    ],
    includes: [
      "Rent collection and rent reviews",
      "Arranging rent warranties",
      "Inventories, and checking tenants in and out",
      "Arranging and coordinating maintenance",
      "Bespoke services",
    ],
    image: "staircase",
    cta: { label: "Talk to lettings", href: "/contact?department=lettings" },
  },
  {
    id: "valuations",
    title: "Valuations",
    summary: "Thinking of selling or letting, or just curious what your home is worth? Book a free, no obligation valuation.",
    body: [
      "Whether you are thinking of selling or letting your property, or just curious to know how much your home is worth, we offer a free, no obligation valuation.",
      "Call us or fill in the simple form and we will contact you to arrange an appointment at a time and date to suit you.",
    ],
    image: "modern-home-evening",
    cta: { label: "Book a valuation", href: "/valuation" },
  },
  {
    id: "mortgages",
    title: "Mortgages",
    summary: "Independent, whole-of-market mortgage and protection advice from Major Estates Financial Services.",
    body: [
      "Major Estates Financial Services Ltd is an independent mortgage broker. It is not tied to any lender, so it looks at the whole of the market to identify the best deals based on your circumstances, subject to eligibility, and helps you through the process from start to finish.",
      "Your mortgage consultation is free and quotes are obligation free.**",
    ],
    includes: [
      "Residential mortgages",
      "First-time buyer mortgages",
      "Buy-to-let mortgages*",
      "Remortgages",
      "Life insurance",
      "Critical illness cover",
      "Income protection",
    ],
    image: "minimal-desk",
    cta: { label: "Contact the mortgage team", href: "/contact?department=mortgages" },
  },
];

export const serviceNotes = {
  lettingsFees: "* Dependent upon service options chosen.",
  buyToLet: "* Not all buy-to-let mortgages are regulated by the Financial Conduct Authority.",
  applicationFee: "** There may be an application fee depending upon client circumstances.",
  repossession: "Your home may be repossessed if you do not keep up repayments on your mortgage.",
} as const;

/** The four commitments shown on the home and about pages, from the About page. */
export const approach = [
  {
    title: "A dedicated, named contact",
    text: "You deal with someone who understands your needs and delivers with continuity, keeping you updated from setting the marketing price and drawing up particulars to viewings, offers, feedback and legal agreements.",
  },
  {
    title: "Free, no obligation valuations",
    text: "Selling, letting or simply curious, we will value your home at a time and date to suit you.",
  },
  {
    title: "Marketed where people look",
    text: "Professional particulars, our office and website, the local press, and the key portals: Rightmove, Zoopla and Prime Location.",
  },
  {
    title: "Regulated and protected",
    text: "A member of The Property Ombudsman, Propertymark (ARLA and NAEA), the Tenancy Deposit Scheme and Client Money Protection.",
  },
] as const;
