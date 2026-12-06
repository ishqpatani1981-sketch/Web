import type { Locator, Page } from "@playwright/test";
import { splitPriceLabel } from "../src/lib/format";
import { expect, listingBy, test } from "./support";
import { startWebhookReceiver } from "./webhook-receiver";

/**
 * Enquiries really arrive at a configured webhook, signed, routed to the right team and
 * carrying what the visitor typed; and the visitor is only told "sent" when they did.
 * Runs against the development server started with ENQUIRY_WEBHOOK_URL pointing here.
 */
test.describe.configure({ mode: "serial", timeout: 180_000 });

let hook: Awaited<ReturnType<typeof startWebhookReceiver>>;
test.beforeAll(async () => {
  hook = await startWebhookReceiver();
});
test.afterAll(async () => {
  await hook?.close();
});

const visitor = { name: "Test Visitor", email: "visitor@example.com", phone: "07956 123456" };

async function fillVisitor(scope: Page | Locator) {
  await scope.getByLabel("Full name").fill(visitor.name);
  await scope.getByLabel("Email").fill(visitor.email);
  await scope.getByLabel("Phone").fill(visitor.phone);
}

/** The confirmation the visitor sees, with its reference (ME-XXXXXX). */
async function expectSent(page: Page) {
  const confirmation = page.locator("[data-form-sent]");
  await expect(confirmation).toBeVisible({ timeout: 30_000 });
  await expect(confirmation).toBeFocused();
  const text = await confirmation.innerText();
  const reference = /ME-[A-Z0-9]{6}/.exec(text)?.[0];
  expect(reference, "reference shown to the visitor").toBeTruthy();
  return { text, reference };
}

test("delivers each kind of enquiry to the right team, then rate-limits a busy sender", async ({ page }) => {
  // Contact form, sales team
  await page.goto("/contact?department=sales");
  await expect(page.getByText("Online enquiries aren’t switched on yet")).toHaveCount(0);
  await fillVisitor(page);
  await page.getByLabel("Message").fill("I would like to talk about selling my flat.");
  await page.getByRole("button", { name: "Send message" }).click();
  let sent = await expectSent(page);
  expect(sent.text).toContain(visitor.email);
  let delivery = hook.last()!;
  expect(delivery.signatureValid).toBe(true);
  expect(delivery.contentType).toBe("application/json");
  expect(delivery.body).toMatchObject({ type: "enquiry.contact", route: "sales", reference: sent.reference, property: null });
  expect(delivery.body.enquiry).toMatchObject({ department: "sales", name: visitor.name, email: visitor.email });
  expect(delivery.body.enquiry.message).toBe("I would like to talk about selling my flat.");
  expect(delivery.body.enquiry).not.toHaveProperty("website");

  // Contact form, general question: the default recipients
  await page.goto("/contact");
  await page.locator('select[name="department"]').selectOption("general");
  await fillVisitor(page);
  await page.getByLabel("Message").fill("A general question for the office.");
  await page.getByRole("button", { name: "Send message" }).click();
  sent = await expectSent(page);
  expect(hook.last()!.body).toMatchObject({ reference: sent.reference, route: "default" });

  // Valuation for letting, postcode typed loosely
  await page.goto("/valuation?service=lettings");
  await fillVisitor(page);
  await page.getByLabel("Property address").fill("12 Example Road, Harrow");
  await page.getByLabel("Postcode").fill("ha35dq");
  await page.getByRole("button", { name: "Request a valuation" }).click();
  sent = await expectSent(page);
  delivery = hook.last()!;
  expect(delivery.body).toMatchObject({ reference: sent.reference, type: "enquiry.valuation", route: "lettings" });
  expect(delivery.body.enquiry).toMatchObject({ postcode: "HA3 5DQ", address: "12 Example Road, Harrow" });

  // Viewing request on a home for sale
  const sale = listingBy((p) => p.listingType === "sale" && p.status === "for-sale");
  await page.goto(`/properties/${sale.slug}`);
  const saleForm = page.locator("#enquire form");
  await saleForm.locator('label:has(input[value="viewing"])').click();
  await fillVisitor(saleForm);
  await saleForm.getByLabel("Message").fill("Saturday mornings suit me.");
  await saleForm.getByRole("button", { name: "Send enquiry" }).click();
  sent = await expectSent(page);
  delivery = hook.last()!;
  expect(delivery.body).toMatchObject({ reference: sent.reference, type: "enquiry.property", route: "sales" });
  expect(delivery.body.enquiry.request).toBe("viewing");
  expect(delivery.body.property?.id).toBe(sale.id);
  expect(delivery.body.property?.url).toMatch(new RegExp(`/properties/${sale.slug}$`));
  expect(delivery.body.property?.price).toContain(splitPriceLabel(sale.priceLabel).amount);

  // A question about a home to rent goes to lettings
  const rental = listingBy((p) => p.listingType === "rent");
  await page.goto(`/properties/${rental.slug}`);
  const rentForm = page.locator("#enquire form");
  await rentForm.locator('label:has(input[value="question"])').click();
  await fillVisitor(rentForm);
  await rentForm.getByRole("button", { name: "Send enquiry" }).click();
  sent = await expectSent(page);
  expect(hook.last()!.body).toMatchObject({ reference: sent.reference, route: "lettings" });
  expect(hook.last()!.body.property?.id).toBe(rental.id);

  // A sixth message inside ten minutes from the same visitor is refused and not delivered.
  const before = hook.deliveries.length;
  await page.goto("/contact?department=lettings");
  await fillVisitor(page);
  await page.getByLabel("Message").fill("One message too many.");
  await page.getByRole("button", { name: "Send message" }).click();
  const problem = page.locator("[data-form-problem]");
  await expect(problem).toContainText("several messages");
  await expect(problem).toContainText("lettings@majorestate.com");
  await expect(page.locator("[data-form-sent]")).toHaveCount(0);
  await expect(page.getByLabel("Message")).toHaveValue("One message too many.");
  expect(hook.deliveries).toHaveLength(before);
});

test("says a message was not sent when the webhook fails, and sends it on a retry", async ({ page }) => {
  hook.state.failing = true;
  await page.goto("/contact?department=mortgages");
  await fillVisitor(page);
  await page.getByLabel("Message").fill("Testing a failed delivery.");
  await page.getByRole("button", { name: "Send message" }).click();
  const problem = page.locator("[data-form-problem]");
  await expect(problem).toContainText("has not been sent");
  await expect(problem).toContainText("mortgage@majorestate.com");
  await expect(problem).toBeFocused();
  await expect(page.locator("[data-form-sent]")).toHaveCount(0);
  await expect(page.getByLabel("Message")).toHaveValue("Testing a failed delivery.");

  hook.state.failing = false;
  await page.getByRole("button", { name: "Send message" }).click();
  const sent = await expectSent(page);
  expect(hook.last()!.body).toMatchObject({ reference: sent.reference, route: "mortgages" });
});

test("does not deliver a form filled in by a bot", async ({ page }) => {
  const before = hook.deliveries.length;
  await page.goto("/contact?department=sales");
  await fillVisitor(page);
  await page.getByLabel("Message").fill("Automated message.");
  await page.locator('input[name="website"]').evaluate((input: HTMLInputElement) => {
    input.value = "http://spam.example";
  });
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("[data-form-problem]")).toContainText(/couldn.t send this form/);
  await expect(page.locator("[data-form-sent]")).toHaveCount(0);
  expect(hook.deliveries).toHaveLength(before);
});
