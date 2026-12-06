/**
 * Notes that the agent publishes on every listing page of majorestate.com, kept
 * word for word (December 2026), plus the lettings fee schedule from its site.
 */

export const SALES_DISCLAIMER =
  "The property particulars are produced in good faith based upon information from the vendor and access for visual appraisal to provide a fair description of the property for the guidance of intending purchasers. These should not be construed as a contract or offer. All details and measurements are approximate and are only a general guide. Any intending purchasers should not rely on them as statements or representations of fact but must satisfy themselves by inspection or otherwise as to the correctness of each of them. Please note, we have not tested the bathroom fittings, kitchen appliances, central heating or electrical systems. If there is any point which is of particular importance to you, we will be pleased to see if we can get more information.";

export const LETTINGS_DISCLAIMER =
  "The property particulars are produced in good faith based upon information from the Landlord and access for visual appraisal to provide a fair description of the property for the guidance of intending tenants. These should not be construed as a contract or offer. All details and any measurements stated are approximate and are only a general guide. Any intending tenants should not rely on them as statements or representations of fact but must satisfy themselves by inspection or otherwise as to the correctness. If there is any point which is of particular importance to you, we will be pleased to see if we can get more information.";

export const SALES_MORTGAGE_NOTE =
  "For a competitive, free, no obligation Mortgage quotation please contact our independent, in-house, whole of market FCA registered Mortgage adviser on 020 8424 8686. We deal with the whole market to find the appropriate residential or buy to let Mortgage deals according to your personal circumstances and subject to status. Your home is at risk if you do not keep up repayments on a mortgage or other loans secured on it. Life assurance may be required. Written quotations available.";

/** "Letting fees information" as shown on the agent's lettings pages. */
export const TENANT_FEES = {
  heading: "Fees applying to all new tenancies from 1st June 2019",
  intro: "We may charge a tenant any or all of the following when required:",
  items: [
    "the rent;",
    "a security deposit with a maximum of 5 weeks rent, or 6 weeks on a property with rent over £50,000 per year;",
    "a holding deposit of no more than one weeks’ rent;",
    "default fee Interest payments for the late payment of rent (up to 3% above Bank of England's annual percentage rate); if rent is more than 14 days overdue;",
    "reasonable charges for lost keys or security fobs;",
    "payments associated with contract variation, at £50 or reasonable costs incurred if higher, when requested by the tenant;",
    "payments associated with early termination of the tenancy, when requested by the tenant;",
    "payments in respect of bills - utilities, communication services, TV licence, council tax and green deal or other energy efficiency charges.",
  ],
} as const;
