/**
 * Landlord fees, word for word from the agent's published fee schedule
 * (public/documents/landlord-fees.pdf, downloaded from majorestate.com on
 * 6 December 2026). Tenant fees are in listing-notes.ts (TENANT_FEES), as shown
 * on every lettings listing. Update both when the agent's schedules change.
 */

export const LANDLORD_FEES = {
  intro: "Our services range from Tenant find to Rent Collection to Full Property Management.",
  services: [
    { name: "Tenant find", fee: "7% of the rent" },
    { name: "Tenant find & rent collection", fee: "9% of the rent" },
    { name: "Full management", fee: "12% of the rent" },
  ],
  vatNote: "The above fees are variable subject to 20% VAT and the final fee will be inclusive of VAT.",
  other: [
    { name: "Deposit registration & protection", fee: "£65.00" },
    { name: "Inventory fees (inclusive of VAT)", fee: "TBC" },
    { name: "Tenant referencing", fee: "£150.00 (subject to number of references)" },
    { name: "Tenancy set-up fees", fee: "£300.00" },
    { name: "Additional inspection", fee: "£90.00" },
  ],
  note: "The above are subject to change and update. Full terms, fees, details and clauses will be provided upon application.",
} as const;

/** From the agent's complaints procedure (public/documents/complaints-procedure.pdf). */
export const COMPLAINTS = {
  steps: [
    "Contact us and let us know what part of our service you are unhappy with, by phone, in writing by post, or by email. We will aim to resolve any issues immediately; if this is not possible, your concerns will be escalated to a manager who will investigate the matter.",
    "We will send you a written acknowledgement within three working days, outlining who is responsible for investigating the issues raised.",
    "We will send a detailed response within fifteen working days, informing you of the outcome. If we need more time, you will receive a written explanation for the delay.",
    "If you feel your complaint has not been fully addressed, let us know: it will be passed to a more senior member of staff, acknowledged within three working days, and a final response issued within fifteen working days where possible.",
  ],
  redress: {
    name: "The Property Ombudsman",
    address: "Milford House, 43-55 Milford Street, Salisbury, Wiltshire, SP1 2BP",
    phone: "01722 333306",
    email: "admin@tpos.co.uk",
    url: "https://www.tpos.co.uk/",
    deadline: "You must refer your complaint to the redress scheme within 12 months of our final correspondence regarding your complaint.",
  },
} as const;
