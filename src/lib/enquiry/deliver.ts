/**
 * Enquiry delivery.
 *
 * This is the integration point for website enquiries. Two channels are supported,
 * both configured with environment variables on the server (never in the browser):
 *
 *   Email via Resend (https://resend.com)
 *     RESEND_API_KEY        API key
 *     ENQUIRY_FROM          verified sender, e.g. "Major Estates website <website@majorestate.com>"
 *     ENQUIRY_TO            default recipient(s), comma separated
 *     ENQUIRY_TO_SALES      optional, sales enquiries and sales valuations
 *     ENQUIRY_TO_LETTINGS   optional, lettings enquiries and lettings valuations
 *     ENQUIRY_TO_MORTGAGES  optional, mortgage enquiries
 *
 *   Webhook (CRM, Zapier, Make, Slack workflow, ...)
 *     ENQUIRY_WEBHOOK_URL     https endpoint that receives a JSON POST
 *     ENQUIRY_WEBHOOK_SECRET  optional; adds an X-Signature-SHA256 HMAC header
 *
 * An enquiry counts as sent only when at least one configured channel accepted it.
 * With nothing configured the visitor is told so and given the phone number and
 * email address instead. See docs/ENQUIRIES.md.
 */
import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { absoluteUrl, contact, site } from "@/lib/site";
import type { Property } from "@/types/property";
import { DEPARTMENT_LABELS, HONEYPOT_FIELD, type Department, type Enquiry } from "./schema";

export type DeliveryResult =
  | { ok: true; reference: string; channels: string[] }
  | { ok: false; reason: "not-configured" | "failed"; reference: string };

type Route = Exclude<Department, "general"> | "default";

function recipientsFor(route: Route): string[] {
  const specific =
    route === "sales"
      ? process.env.ENQUIRY_TO_SALES
      : route === "lettings"
        ? process.env.ENQUIRY_TO_LETTINGS
        : route === "mortgages"
          ? process.env.ENQUIRY_TO_MORTGAGES
          : undefined;
  return (specific || process.env.ENQUIRY_TO || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function routeFor(enquiry: Enquiry, property: Property | null): Route {
  switch (enquiry.kind) {
    case "property":
      return property?.listingType === "rent" ? "lettings" : "sales";
    case "valuation":
      return enquiry.service;
    case "contact":
      return enquiry.department === "general" ? "default" : enquiry.department;
  }
}

/** Short reference the office and the visitor can both quote, e.g. "ME-7K3Q9P". */
function newReference(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(6);
  return `ME-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

function subjectFor(enquiry: Enquiry, property: Property | null, reference: string): string {
  switch (enquiry.kind) {
    case "property": {
      const what = enquiry.request === "viewing" ? "Viewing request" : "Property enquiry";
      return `${what}: ${property?.location.displayAddress ?? enquiry.propertySlug} (${property?.id ?? "unknown"}) [${reference}]`;
    }
    case "valuation":
      return `${enquiry.service === "sales" ? "Sales" : "Lettings"} valuation request: ${enquiry.postcode} [${reference}]`;
    case "contact":
      return `Website enquiry for ${DEPARTMENT_LABELS[enquiry.department]} [${reference}]`;
  }
}

function lines(enquiry: Enquiry, property: Property | null): Array<[string, string]> {
  const rows: Array<[string, string]> = [];
  if (enquiry.kind === "property") {
    rows.push(["Request", enquiry.request === "viewing" ? "Arrange a viewing" : "Question about the property"]);
    if (property) {
      rows.push(
        ["Property", property.title],
        ["Address", property.location.displayAddress],
        ["Price", property.priceLabel],
        ["Status", property.statusLabel],
        ["Agent reference", property.id],
        ["Listing", absoluteUrl(`/properties/${property.slug}`)],
      );
    } else {
      rows.push(["Listing", enquiry.propertySlug]);
    }
  }
  if (enquiry.kind === "valuation") {
    rows.push(["Valuation", enquiry.service === "sales" ? "Sales valuation" : "Lettings valuation"]);
    rows.push(["Property address", enquiry.address], ["Postcode", enquiry.postcode]);
  }
  if (enquiry.kind === "contact") rows.push(["Department", DEPARTMENT_LABELS[enquiry.department]]);
  rows.push(["Name", enquiry.name], ["Email", enquiry.email], ["Phone", enquiry.phone]);
  return rows;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

function renderEmail(enquiry: Enquiry, property: Property | null, reference: string, submittedAt: Date) {
  const rows = lines(enquiry, property);
  const when = submittedAt.toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "long", timeStyle: "short" });
  const message = enquiry.message?.trim() || "(no message)";
  const text = [
    `New enquiry from the ${site.name} website`,
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Message:",
    message,
    "",
    `Website reference: ${reference}`,
    `Sent: ${when} (UK time)`,
    "",
    "Reply to this email to answer the enquirer directly.",
  ].join("\n");
  const html = `<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;color:#221a1f;line-height:1.5">
<p style="font-size:16px;margin:0 0 16px">New enquiry from the ${escapeHtml(site.name)} website</p>
<table cellpadding="6" cellspacing="0" style="border-collapse:collapse;font-size:14px">
${rows.map(([k, v]) => `<tr><td style="color:#5b4e56;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`).join("\n")}
</table>
<p style="font-size:14px;margin:16px 0 4px;color:#5b4e56">Message</p>
<p style="font-size:14px;margin:0;white-space:pre-wrap">${escapeHtml(message)}</p>
<p style="font-size:12px;color:#70646b;margin-top:24px">Website reference ${escapeHtml(reference)} &middot; ${escapeHtml(when)} (UK time)</p>
</body></html>`;
  return { text, html };
}

async function sendWithResend(to: string[], subject: string, replyTo: string, body: { text: string; html: string }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.ENQUIRY_FROM, to, subject, reply_to: replyTo, text: body.text, html: body.html }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}`);
}

async function sendToWebhook(url: string, payload: unknown) {
  const body = JSON.stringify(payload);
  const headers: Record<string, string> = { "Content-Type": "application/json", "User-Agent": "major-estates-website" };
  const secret = process.env.ENQUIRY_WEBHOOK_SECRET;
  if (secret) headers["X-Signature-SHA256"] = createHmac("sha256", secret).update(body).digest("hex");
  const res = await fetch(url, { method: "POST", headers, body, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
}

/** HTTPS only, except a localhost receiver during local development (for testing the form end to end). */
function webhookUrl(): string | null {
  const raw = process.env.ENQUIRY_WEBHOOK_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:") return url.toString();
    const local = url.protocol === "http:" && (url.hostname === "localhost" || url.hostname === "127.0.0.1");
    return local && process.env.NODE_ENV === "development" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** True when at least one delivery channel is configured for this kind of enquiry. */
export function isDeliveryConfigured(route: Route = "default"): boolean {
  const email = Boolean(process.env.RESEND_API_KEY && process.env.ENQUIRY_FROM && recipientsFor(route).length);
  return email || webhookUrl() !== null;
}

export async function deliverEnquiry(enquiry: Enquiry, property: Property | null): Promise<DeliveryResult> {
  const reference = newReference();
  const route = routeFor(enquiry, property);
  const submittedAt = new Date();
  const tasks: Array<{ channel: string; run: () => Promise<void> }> = [];

  const to = recipientsFor(route);
  if (process.env.RESEND_API_KEY && process.env.ENQUIRY_FROM && to.length) {
    const subject = subjectFor(enquiry, property, reference);
    const body = renderEmail(enquiry, property, reference, submittedAt);
    tasks.push({ channel: "email", run: () => sendWithResend(to, subject, enquiry.email, body) });
  }

  const hook = webhookUrl();
  if (hook) {
    const fields = Object.fromEntries(Object.entries(enquiry).filter(([key]) => key !== HONEYPOT_FIELD));
    const payload = {
      type: `enquiry.${enquiry.kind}`,
      reference,
      submittedAt: submittedAt.toISOString(),
      route,
      enquiry: fields,
      property: property
        ? { id: property.id, title: property.title, address: property.location.displayAddress, price: property.priceLabel, status: property.statusLabel, url: absoluteUrl(`/properties/${property.slug}`) }
        : null,
    };
    tasks.push({ channel: "webhook", run: () => sendToWebhook(hook, payload) });
  }

  if (tasks.length === 0) {
    console.warn(`[enquiry] ${reference}: no delivery channel configured (${enquiry.kind}); visitor shown ${contact.phone}`);
    return { ok: false, reason: "not-configured", reference };
  }

  const results = await Promise.allSettled(tasks.map((t) => t.run()));
  const delivered = tasks.filter((_, i) => results[i].status === "fulfilled").map((t) => t.channel);
  results.forEach((r, i) => {
    // Log the failure, never the visitor's details.
    if (r.status === "rejected") console.error(`[enquiry] ${reference}: ${tasks[i].channel} failed: ${String(r.reason)}`);
  });
  return delivered.length > 0 ? { ok: true, reference, channels: delivered } : { ok: false, reason: "failed", reference };
}
