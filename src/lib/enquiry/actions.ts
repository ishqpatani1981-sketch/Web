"use server";

/**
 * Server action behind every enquiry form (property, contact, valuation).
 *
 * The visitor is only told an enquiry was sent when a delivery channel accepted it
 * (see deliver.ts). Otherwise the form keeps what they typed and offers the phone
 * number and email address instead.
 */
import { headers } from "next/headers";
import { getPropertyBySlug } from "@/data/properties";
import { contact } from "@/lib/site";
import { deliverEnquiry } from "./deliver";
import { rateLimit } from "./rate-limit";
import { HONEYPOT_FIELD, LIMITS, enquirySchema, type EnquiryState } from "./schema";

/** Phone number and the most relevant team email, for when the form can't deliver. */
function fallback(raw: Record<string, unknown>): string {
  let email: string = contact.emails.sales;
  if (raw.kind === "contact" && raw.department === "lettings") email = contact.emails.lettings;
  if (raw.kind === "contact" && raw.department === "mortgages") email = contact.emails.mortgages;
  if (raw.kind === "valuation" && raw.service === "lettings") email = contact.emails.lettings;
  if (raw.kind === "property" && typeof raw.propertySlug === "string") {
    if (getPropertyBySlug(raw.propertySlug)?.listingType === "rent") email = contact.emails.lettings;
  }
  return `call us on ${contact.phone} or email ${email}`;
}

/** Text fields from the submission, trimmed to sane lengths, to refill the form. */
function echo(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("$ACTION") || key === HONEYPOT_FIELD || typeof value !== "string") continue;
    values[key] = value.slice(0, LIMITS.message);
  }
  return values;
}

async function clientKey(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || "unknown";
}

export async function submitEnquiry(_previous: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const values = echo(formData);

  const raw = Object.fromEntries(
    [...formData.entries()].filter(([key, value]) => !key.startsWith("$ACTION") && typeof value === "string"),
  );
  const FALLBACK = fallback(raw);
  if (typeof raw[HONEYPOT_FIELD] === "string" && raw[HONEYPOT_FIELD] !== "") {
    // Almost certainly automated. Say plainly that nothing was sent.
    return {
      status: "rejected",
      message: `Sorry, we couldn't send this form. To reach us, please ${FALLBACK}.`,
      fieldErrors: {},
      values,
    };
  }

  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { status: "invalid", message: "Please check the highlighted fields.", fieldErrors, values };
  }
  const enquiry = parsed.data;

  const property = enquiry.kind === "property" ? (getPropertyBySlug(enquiry.propertySlug) ?? null) : null;
  if (enquiry.kind === "property" && !property) {
    return {
      status: "invalid",
      message: `We couldn't find that property. To ask about it, please ${FALLBACK}.`,
      fieldErrors: {},
      values,
    };
  }

  const limit = rateLimit(await clientKey());
  if (!limit.allowed) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
    return {
      status: "rate-limited",
      message: `You've sent several messages in a short time. Please try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}, or ${FALLBACK}.`,
      fieldErrors: {},
      values,
    };
  }

  const result = await deliverEnquiry(enquiry, property);
  if (result.ok) return { status: "sent", reference: result.reference, email: enquiry.email };

  if (result.reason === "not-configured") {
    return {
      status: "unavailable",
      message: `Online enquiries aren't connected yet, so this message has not been sent. To reach the team, please ${FALLBACK}.`,
      fieldErrors: {},
      values,
    };
  }
  return {
    status: "failed",
    message: `Sorry, something went wrong and your message has not been sent. Please try again, or ${FALLBACK}.`,
    fieldErrors: {},
    values,
  };
}
