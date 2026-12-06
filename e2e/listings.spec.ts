import { splitPriceLabel } from "../src/lib/format";
import { expect, listings, test } from "./support";

/**
 * Every imported listing has a working page: it loads, names the home, shows the published
 * price, paints its first photo, describes itself to search engines and logs no errors.
 */
test.describe("listing pages", () => {
  for (const p of listings) {
    test(`${p.id}: ${p.location.displayAddress}`, async ({ page }) => {
      const response = await page.goto(`/properties/${p.slug}`);
      expect(response?.status()).toBe(200);

      await expect(page.locator("h1#property-title")).toHaveAccessibleName(p.location.displayAddress);
      await expect(page.locator("main")).toContainText(splitPriceLabel(p.priceLabel).amount);

      const firstPhoto = page.locator('img[fetchpriority="high"]').first();
      await expect(firstPhoto).toHaveAttribute("alt", /.+/);
      await expect.poll(() => firstPhoto.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);

      const structuredData = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("");
      expect(structuredData).toContain(`/properties/${p.slug}`);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/properties/${p.slug}$`));
    });
  }
});

test.describe("listing not found", () => {
  test("an unknown address gets the listing 404 page", async ({ page, consoleErrors }) => {
    const response = await page.goto("/properties/a-home-that-was-never-listed-123");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(/no longer listed here/i);
    await expect(page.getByRole("link", { name: "Homes for sale" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
    // The browser logs the 404 response itself.
    consoleErrors.splice(0, consoleErrors.length, ...consoleErrors.filter((e) => !/status of 404/.test(e)));
  });

  test("any other unknown page gets the site 404 page", async ({ page, consoleErrors }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle(/Page not found/);
    consoleErrors.splice(0, consoleErrors.length, ...consoleErrors.filter((e) => !/status of 404/.test(e)));
  });
});
