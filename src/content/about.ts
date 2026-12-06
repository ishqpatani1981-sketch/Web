/**
 * About page copy, from the agent's About Us page (majorestate.com/about-us,
 * retrieved 6 December 2026). Sentences are the agent's own, lightly edited for
 * length; no claim goes beyond that page. Two figures differ across the agent's
 * pages (experience: 25 / 32 / 35 years; landlords: 400 / 450), so the
 * conservative figures in src/lib/site.ts are used. The dated reference to
 * Brexit and the TPO's "29 years" (both from older copy) are left out, and so is
 * the About page's "rates starting from just 5%": the agent's landlord fee
 * schedule (public/documents/landlord-fees.pdf) starts at 7% plus VAT.
 */

export const aboutIntro =
  "Welcome to Major Estates, your well established, independent estate agent based in Harrow. We have a long standing reputation for speedy property sales, fast property lets and achieving higher rents, with a ‘personal touch’ and ‘service excellence’ ethos for our valued customers.";

export const aboutChapters = [
  {
    id: "trust",
    eyebrow: "Trust matters",
    title: "Trusted by landlords and vendors",
    paragraphs: [
      "We feel proud and privileged to rent and manage properties for over 400 valued landlords who have placed their trust in us. We have successfully sold hundreds of properties for vendors, generally achieving market or higher prices.",
      "Our services range from tenant find and rent collection to full property management, and our sales commission rate is highly competitive.",
    ],
    image: "staircase",
  },
  {
    id: "working-for-you",
    eyebrow: "Working for you",
    title: "A dedicated, named point of contact",
    paragraphs: [
      "Our clients benefit from a dedicated, named point of contact: someone who understands your needs and delivers for you with continuity.",
      "We keep you updated every step of the way, from setting the marketing price and drawing up property particulars to arranging viewings, offers received, feedback from viewers and legal agreements.",
    ],
    image: "living-room-light",
  },
  {
    id: "knowledge",
    eyebrow: "Finger on the pulse",
    title: "Up to date in a changing industry",
    paragraphs: [
      "Legislation and regulation in property change constantly, so we keep abreast of developments within the industry. Our up-to-date knowledge of the market and our experience give us the edge to add value for our customers and help you make informed choices and decisions.",
    ],
    image: "minimal-desk",
  },
  {
    id: "marketing",
    eyebrow: "Marketing matters",
    title: "Particulars you sign off, marketing that reaches buyers",
    paragraphs: [
      "For vendors and landlords, we prepare professional property particulars in consultation with you, and market your property once you agree and sign off.",
      "Properties are marketed in our office, in the local press, on our website and on the key online portals.",
    ],
    image: "interior-open",
  },
] as const;

/** Membership descriptions, from the "Peace of mind" section of the About page. */
export const membershipNotes: Record<string, string> = {
  TPO: "Provides consumers and property agents with a free, impartial and independent alternative dispute resolution service.",
  ARLA: "The UK’s foremost professional body for letting agents, now part of Propertymark.",
  NAEA: "The UK’s leading professional body for estate agency, now part of Propertymark.",
  TDS: "Under the Housing Act 2004, every landlord or letting agent that takes a deposit for an assured shorthold tenancy in England and Wales must join a tenancy deposit scheme.",
  CMP: "Client Money Protection reimburses landlords and tenants should an agent misappropriate their rent, deposit or other client funds.",
};
