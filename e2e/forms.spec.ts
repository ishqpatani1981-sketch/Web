import type { Page } from "@playwright/test";
import { expect, listingBy, test } from "./support";

/**
 * The forms on a site with no delivery configured (the production build these tests use).
 * They must check what was typed, keep it after a problem, and never say a message was
 * sent: the visitor is told plainly to phone or email instead.
 */
const problem = (page: Page) => page.locator("[data-form-problem]");
const notSent = /has not been sent/;

async function fillContactDetails(scope: Page | ReturnType<Page["locator"]>, phone = "020 8424 8686") {
  await scope.getByLabel("Full name").fill("Test Person");
  await scope.getByLabel("Email").fill("test@example.com");
  await scope.getByLabel("Phone").fill(phone);
}

test.describe("enquiry forms without a delivery service", () => {
  test("contact form: preselects a team, validates, keeps what was typed and says it was not sent", async ({ page }) => {
    await page.goto("/contact?department=lettings");
    const department = page.locator('select[name="department"]');
    await expect(department).toHaveValue("lettings");
    await expect(page.getByText("Online enquiries aren’t switched on yet")).toBeVisible();

    await page.goto("/contact?department=nonsense");
    await expect(department).toHaveValue("");

    // A phone number the browser accepts but the server does not.
    await department.selectOption("mortgages");
    await fillContactDetails(page, "12");
    await page.getByLabel("Message").fill("Hello, this is a test message.");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByLabel("Phone")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Phone")).toBeFocused();
    await expect(page.getByLabel("Full name")).toHaveValue("Test Person");
    await expect(department).toHaveValue("mortgages");
    await expect(page.getByLabel("Message")).toHaveValue("Hello, this is a test message.");

    await page.getByLabel("Phone").fill("020 8424 8686");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(problem(page)).toContainText(notSent);
    await expect(problem(page)).toContainText("mortgage@majorestate.com");
    await expect(problem(page)).toBeFocused();
    await expect(page.locator("[data-form-sent]")).toHaveCount(0);
    await expect(page.getByLabel("Phone")).toHaveValue("020 8424 8686");
  });

  test("valuation form: preselects a service, checks the postcode and points to the right team", async ({ page }) => {
    await page.goto("/valuation?service=lettings");
    await expect(page.locator('input[name="service"][value="lettings"]')).toBeChecked();
    await page.goto("/valuation");
    await expect(page.locator('input[name="service"]:checked')).toHaveCount(0);

    await page.locator('label:has(input[value="sales"])').click();
    await fillContactDetails(page, "07956 000000");
    await page.getByLabel("Property address").fill("1 Example Road, Harrow");
    await page.getByLabel("Postcode").fill("XYZ");
    await page.getByRole("button", { name: "Request a valuation" }).click();
    await expect(page.getByLabel("Postcode")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Postcode")).toBeFocused();
    await expect(page.locator('input[name="service"][value="sales"]')).toBeChecked();

    await page.getByLabel("Postcode").fill("ha35dq");
    await page.getByRole("button", { name: "Request a valuation" }).click();
    await expect(problem(page)).toContainText(notSent);
    await expect(problem(page)).toContainText("sales@majorestate.com");

    await page.locator('label:has(input[value="lettings"])').click();
    await page.getByRole("button", { name: "Request a valuation" }).click();
    await expect(problem(page)).toContainText("lettings@majorestate.com");
    await expect(page.locator("[data-form-sent]")).toHaveCount(0);
  });

  test("listing enquiry form: asks for a viewing and points to the listing's team", async ({ page }) => {
    const rental = listingBy((p) => p.listingType === "rent" && p.status === "to-rent");
    await page.goto(`/properties/${rental.slug}`);
    const enquiry = page.locator("#enquire form");
    await enquiry.scrollIntoViewIfNeeded();
    await enquiry.locator('label:has(input[value="viewing"])').click();
    await fillContactDetails(enquiry);
    await enquiry.getByRole("button", { name: "Send enquiry" }).click();
    await expect(problem(page)).toContainText(notSent);
    await expect(problem(page)).toContainText("lettings@majorestate.com");
    await expect(page.locator("[data-form-sent]")).toHaveCount(0);
  });

  test("a form filled in by a bot is refused, not shown as sent", async ({ page }) => {
    await page.goto("/contact?department=sales");
    await fillContactDetails(page);
    await page.getByLabel("Message").fill("Automated message.");
    await page.locator('input[name="website"]').evaluate((input: HTMLInputElement) => {
      input.value = "http://spam.example";
    });
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(problem(page)).toContainText(/couldn.t send this form/);
    await expect(page.locator("[data-form-sent]")).toHaveCount(0);
  });
});
