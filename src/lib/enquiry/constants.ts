/**
 * Enquiry form field names, limits and result states, shared by the forms in the
 * browser and the server action. No validation library here, so importing this
 * from a form adds almost nothing to the page; the validation lives in ./schema.
 */

export const DEPARTMENTS = ["sales", "lettings", "mortgages", "general"] as const;
export type Department = (typeof DEPARTMENTS)[number];

export const DEPARTMENT_LABELS: Record<Department, string> = {
  sales: "Sales",
  lettings: "Lettings",
  mortgages: "Mortgages",
  general: "General enquiry",
};

export const LIMITS = { name: 100, email: 200, phone: 25, message: 2000, address: 200, postcode: 10 } as const;

/** Hidden field that people never see or fill in; automated form fillers often do. */
export const HONEYPOT_FIELD = "website";

/**
 * What the server action tells the form. `values` are echoed back (never on
 * success) so the visitor does not lose what they typed.
 */
export type EnquiryState =
  | { status: "idle" }
  | { status: "sent"; reference: string; email: string }
  | {
      status: "invalid" | "unavailable" | "failed" | "rate-limited" | "rejected";
      message: string;
      fieldErrors: Partial<Record<string, string>>;
      values: Record<string, string>;
    };

export const initialEnquiryState: EnquiryState = { status: "idle" };
