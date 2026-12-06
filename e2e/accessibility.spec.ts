import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, listingBy, scrollThrough, test } from "./support";

/**
 * Automated WCAG 2.2 AA checks (axe-core) on every kind of page and on the menu and photo
 * viewer, on desktop and mobile. Pages are scrolled first so scroll-triggered reveals have
 * finished. Automated checks find many problems but not all; a pass with a screen reader
 * is still worth doing before launch.
 */
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const summary = violations.map((v) => `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.map((n) => n.target.join(" ")).join("\n    ")}`);
  expect(summary, "axe violations").toEqual([]);
}

const sale = listingBy((p) => p.listingType === "sale" && p.floorplans.length > 0);
const rental = listingBy((p) => p.listingType === "rent");
const completed = listingBy((p) => p.status === "sold" || p.status === "let-agreed");

const pages = [
  "/",
  "/properties",
  "/properties?type=rent&beds=2",
  "/properties?type=sale&location=Atlantis",
  `/properties/${sale.slug}`,
  `/properties/${rental.slug}`,
  `/properties/${completed.slug}`,
  "/about",
  "/services",
  "/contact",
  "/valuation",
  "/fees",
  "/privacy",
  "/terms",
  "/credits",
];

test.describe("accessibility", () => {
  for (const path of pages) {
    test(`page ${path}`, async ({ page }) => {
      await page.goto(path);
      await scrollThrough(page);
      await expectNoViolations(page);
    });
  }

  test("not found pages", async ({ page, consoleErrors }) => {
    for (const path of ["/no-such-page", "/properties/a-home-that-was-never-listed-123"]) {
      await page.goto(path);
      await scrollThrough(page);
      await expectNoViolations(page);
    }
    consoleErrors.splice(0, consoleErrors.length, ...consoleErrors.filter((e) => !/status of 404/.test(e)));
  });

  test("full-screen photo viewer", async ({ page }) => {
    await page.goto(`/properties/${sale.slug}`);
    await page.getByRole("button", { name: /^Open photo 1 of/ }).click();
    await expect(page.getByRole("dialog", { name: /^Photos of/ })).toBeVisible();
    await page.waitForTimeout(600);
    await expectNoViolations(page);
  });

  test("phone menu", async ({ page, isMobile }) => {
    test.skip(!isMobile, "The menu button only shows on small screens.");
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
    // Let the menu finish fading in.
    await page.waitForTimeout(1500);
    await expectNoViolations(page);
  });

  test("form error state", async ({ page }) => {
    await page.goto("/contact?department=sales");
    await page.getByLabel("Full name").fill("Test Person");
    await page.getByLabel("Email").fill("test@example.com");
    await page.getByLabel("Phone").fill("12");
    await page.getByLabel("Message").fill("Hello, this is a test message.");
    await page.getByRole("button", { name: "Send message" }).click();
    const phone = page.getByLabel("Phone");
    await expect(phone).toHaveAttribute("aria-invalid", "true");
    // The error is tied to its field, so screen readers read it out with the field.
    await expect(phone).toHaveAccessibleDescription(/.+/);
    await expectNoViolations(page);
  });
});
