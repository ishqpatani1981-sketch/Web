# Enquiries: how the forms deliver

The site has three forms:

| Form | Where |
| --- | --- |
| Property enquiry ("Arrange a viewing" or "Ask a question") | On every listing page |
| Contact | `/contact`, choosing Sales, Lettings, Mortgages or General |
| Valuation request | `/valuation`, choosing sales or lettings |

All three post to one server action (`src/lib/enquiry/actions.ts`). It checks the input on the server (`schema.ts`) and passes the enquiry to `src/lib/enquiry/deliver.ts`, the single integration point for delivery.

**A visitor is told "sent" only when a delivery service has accepted the message.** Otherwise the form keeps everything they typed, says plainly that the message has **not** been sent, and gives the phone number and the right team's email address.

## Current state: not connected

No delivery service is configured yet. Until one is:

- each form shows a notice: "Online enquiries aren't switched on yet. … Please call 020 8424 8686 or email …";
- a submission answers "Online enquiries aren't connected yet, so this message has not been sent", with the same details.

Nothing is lost silently and nothing pretends to be sent. To switch the forms on, configure **at least one** of the two channels below.

## Option 1: email, via Resend

1. Create a [Resend](https://resend.com) account and verify the sending domain (for example `majorestate.com`). Verification means adding DNS records to the domain, which needs the domain owner's approval.
2. Create an API key with "sending access" only.
3. Set these environment variables in Vercel (Project → Settings → Environment Variables) for Production and, to test first, Preview:

| Variable | Example | Notes |
| --- | --- | --- |
| `RESEND_API_KEY` | `re_…` | Secret. Never commit it. |
| `ENQUIRY_FROM` | `Major Estates website <website@majorestate.com>` | Must use the verified domain |
| `ENQUIRY_TO` | `sales@majorestate.com` | Default recipients, comma separated. Also used for any team below that isn't set. |
| `ENQUIRY_TO_SALES` | `sales@majorestate.com` | Optional |
| `ENQUIRY_TO_LETTINGS` | `lettings@majorestate.com` | Optional |
| `ENQUIRY_TO_MORTGAGES` | `mortgage@majorestate.com` | Optional |

Each email has:

- a subject naming the request and reference, e.g. `Viewing request: Kingshill Avenue, Harrow (2327) [ME-7K3Q9P]`;
- the listing's details and link, where there is one;
- the visitor's name, email, phone and message.

**Reply-To** is the visitor's address, so the team can simply reply.

## Option 2: webhook, for a CRM or automation tool

Any HTTPS endpoint that accepts a JSON POST will do: a CRM's web-lead endpoint, Zapier, Make, Power Automate, n8n or a Slack workflow.

| Variable | Notes |
| --- | --- |
| `ENQUIRY_WEBHOOK_URL` | Must be `https://`. A plain `http://localhost` address is accepted only by `next dev`, for local testing. |
| `ENQUIRY_WEBHOOK_SECRET` | Optional but recommended. Adds an `X-Signature-SHA256` header: a hex HMAC-SHA256 of the raw body, keyed with the secret. |

Each request is sent with `Content-Type: application/json` and `User-Agent: major-estates-website`. A response other than 2xx counts as a failure. The body looks like this:

```json
{
  "type": "enquiry.property",
  "reference": "ME-7K3Q9P",
  "submittedAt": "2026-12-06T14:03:11.204Z",
  "route": "sales",
  "enquiry": {
    "kind": "property",
    "propertySlug": "kingshill-avenue-harrow-2327",
    "request": "viewing",
    "name": "…",
    "email": "…",
    "phone": "…",
    "message": "…"
  },
  "property": {
    "id": "2327",
    "title": "1 bedroom apartment for sale",
    "address": "Kingshill Avenue, Harrow",
    "price": "£275,000",
    "status": "Sold",
    "url": "https://…/properties/kingshill-avenue-harrow-2327"
  }
}
```

The fields vary by form:

| `type` | Extra `enquiry` fields | `property` |
| --- | --- | --- |
| `enquiry.contact` | `department` | `null` |
| `enquiry.valuation` | `service`, `address`, `postcode` (normalised, e.g. `HA3 5DQ`) | `null` |

To check the signature on the receiving end (Node):

```js
import { createHmac, timingSafeEqual } from "node:crypto";

const expected = createHmac("sha256", process.env.ENQUIRY_WEBHOOK_SECRET).update(rawBody).digest();
const given = Buffer.from(request.headers["x-signature-sha256"] ?? "", "hex");
const valid = given.length === expected.length && timingSafeEqual(given, expected);
```

## Both channels

Both channels can be set at once. The enquiry then goes to both, and counts as sent if **either** accepts it. A failure of the other is logged with the reference, never the visitor's details. Each channel has 10 seconds to answer.

## Routing

| Enquiry | Route | Email recipients |
| --- | --- | --- |
| Property enquiry, home for sale | `sales` | `ENQUIRY_TO_SALES`, else `ENQUIRY_TO` |
| Property enquiry, home to rent | `lettings` | `ENQUIRY_TO_LETTINGS`, else `ENQUIRY_TO` |
| Valuation, sales or lettings | `sales` / `lettings` | as above |
| Contact: Sales / Lettings / Mortgages | `sales` / `lettings` / `mortgages` | the matching variable, else `ENQUIRY_TO` |
| Contact: General | `default` | `ENQUIRY_TO` |

The "not switched on" notice shows on a form until every route it can use has a channel. The contact form, for example, needs all four routes covered. Setting `ENQUIRY_TO` (with the key and sender) or the webhook covers everything.

## After changing a variable

**Redeploy.** Vercel applies environment variables only to new deployments, and listing pages are built in advance. Then send a test enquiry from each form on the preview and check that it arrives.

## Spam and abuse

- **Hidden field.** The forms include a field named `website` that people never see. A submission that fills it in is refused and not delivered.
- **Rate limit.** Each visitor address may send five valid messages in ten minutes; after that, the form asks them to wait or to call. The count is kept in memory on each server instance, so it is best effort. For a hard limit, add a rate-limit rule for POST requests in the Vercel Firewall, or move `src/lib/enquiry/rate-limit.ts` to a shared store such as Upstash Redis.
- **Validation.** Every field is validated on the server, with length limits. A listing enquiry must name a listing that exists.

## Adding another channel

To send enquiries somewhere else (SMTP, Microsoft 365, a CRM's own API), add a task to `deliverEnquiry()` in `src/lib/enquiry/deliver.ts`, and include its settings in `isDeliveryConfigured()`. The rule to keep is that a channel counts as delivered only when the service confirmed it.

## Tests

`npm run test:e2e` checks the forms with no channel configured. It also runs a development server pointed at a local webhook receiver, and checks that:

- each kind of enquiry arrives signed, on the right route and with what the visitor typed;
- the visitor sees the reference;
- a failing webhook gives "has not been sent" and a retry succeeds;
- the rate limit and the hidden field stop delivery.
