/**
 * Enquiry validation, used on the server by the action that checks and delivers
 * enquiries. The forms import their field names and limits from ./constants, which
 * keeps this validation library out of the browser bundle.
 */
import { z } from "zod";
import { DEPARTMENTS, HONEYPOT_FIELD, LIMITS } from "./constants";

export * from "./constants";

const name = z
  .string("Please enter your name")
  .trim()
  .min(2, "Please enter your name")
  .max(LIMITS.name, `Please keep your name under ${LIMITS.name} characters`);

const email = z
  .string("Please enter your email address")
  .trim()
  .min(1, "Please enter your email address")
  .max(LIMITS.email, "That email address is too long")
  .pipe(z.email("Please enter a valid email address"));

const phone = z
  .string("Please enter your phone number")
  .trim()
  .min(1, "Please enter your phone number")
  .max(LIMITS.phone, "Please enter a valid phone number")
  .regex(/^\+?[\d\s()-]+$/, "Please enter a valid phone number")
  .refine((v) => v.replace(/\D/g, "").length >= 7, "Please enter a valid phone number");

const optionalMessage = z
  .string()
  .trim()
  .max(LIMITS.message, `Please keep your message under ${LIMITS.message} characters`)
  .optional()
  .default("");

const honeypot = z.string().max(0).optional();

export const propertyEnquirySchema = z.object({
  kind: z.literal("property"),
  propertySlug: z.string().trim().min(1).max(200),
  request: z.enum(["viewing", "question"], "Please choose what you would like"),
  name,
  email,
  phone,
  message: optionalMessage,
  [HONEYPOT_FIELD]: honeypot,
});

export const contactSchema = z.object({
  kind: z.literal("contact"),
  department: z.enum(DEPARTMENTS, "Please choose who you would like to contact"),
  name,
  email,
  phone,
  message: z
    .string("Please enter a message")
    .trim()
    .min(10, "Please tell us a little more (at least 10 characters)")
    .max(LIMITS.message, `Please keep your message under ${LIMITS.message} characters`),
  [HONEYPOT_FIELD]: honeypot,
});

export const valuationSchema = z.object({
  kind: z.literal("valuation"),
  service: z.enum(["sales", "lettings"], "Please choose a sales or lettings valuation"),
  name,
  email,
  phone,
  address: z
    .string("Please enter the property address")
    .trim()
    .min(5, "Please enter the property address")
    .max(LIMITS.address, "Please shorten the address"),
  postcode: z
    .string("Please enter the postcode")
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/, "Please enter a valid UK postcode")
    .transform((v) => v.replace(/^(.+?)\s*(\d[A-Z]{2})$/, "$1 $2")),
  message: optionalMessage,
  [HONEYPOT_FIELD]: honeypot,
});

export const enquirySchema = z.discriminatedUnion("kind", [propertyEnquirySchema, contactSchema, valuationSchema]);

export type PropertyEnquiry = z.infer<typeof propertyEnquirySchema>;
export type ContactEnquiry = z.infer<typeof contactSchema>;
export type ValuationEnquiry = z.infer<typeof valuationSchema>;
export type Enquiry = z.infer<typeof enquirySchema>;
export type EnquiryKind = Enquiry["kind"];
