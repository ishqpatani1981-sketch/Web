import { expect, listingBy, test } from "./support";

/** Getting around the site with a mouse, a keyboard and a phone. Runs on desktop and mobile. */
test.describe("navigation", () => {
  test("the skip link takes keyboard users straight to the content", async ({ page, isMobile }) => {
    test.skip(isMobile, "Keyboard navigation is checked on desktop.");
    await page.goto("/about");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("the main menu reaches every section", async ({ page, isMobile }) => {
    await page.goto("/");
    const destinations = [
      { name: "Buy", url: /\/properties\?type=sale$/ },
      { name: "Services", url: /\/services$/ },
      { name: "About", url: /\/about$/ },
      { name: "Contact", url: /\/contact$/ },
    ];
    for (const { name, url } of destinations) {
      if (isMobile) {
        await page.getByRole("button", { name: "Open menu" }).click();
        await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name, exact: true }).click();
      } else {
        await page.locator("header[data-site-header]").getByRole("link", { name, exact: true }).click();
      }
      await expect(page).toHaveURL(url);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });

  test("the phone menu closes with Escape and returns focus", async ({ page, isMobile }) => {
    test.skip(!isMobile, "The menu button only shows on small screens.");
    await page.goto("/");
    const open = page.getByRole("button", { name: "Open menu" });
    await open.click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link", { name: /020 8424 8686/ })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(open).toBeFocused();
  });

  test("the home page calls to action lead to the search and the team", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Explore Properties" }).click();
    await expect(page).toHaveURL(/\/properties/);
    await page.goto("/");
    await page.getByRole("link", { name: "Contact Our Team" }).click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  test("a listing opens from the search and its photos open full screen", async ({ page, isMobile }) => {
    const home = listingBy((p) => p.listingType === "sale" && p.images.length >= 3);
    await page.goto("/properties?type=sale");
    await page.locator(`main a[href="/properties/${home.slug}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`/properties/${home.slug}$`));
    await expect(page.locator("h1#property-title")).toHaveAccessibleName(home.location.displayAddress);

    const opener = page.getByRole("button", { name: `Open photo 1 of ${home.images.length} in full screen` });
    await opener.click();
    const viewer = page.getByRole("dialog", { name: `Photos of ${home.location.displayAddress}` });
    await expect(viewer).toBeVisible();
    await expect(viewer).toContainText(`Photo 1 of ${home.images.length}`);
    if (!isMobile) {
      await page.keyboard.press("ArrowRight");
      await expect(viewer).toContainText(`Photo 2 of ${home.images.length}`);
    }
    await page.keyboard.press("Escape");
    await expect(viewer).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("the footer gives the office's details and legal pages", async ({ page, request }) => {
    await page.goto("/");
    const footer = page.locator("footer[data-site-footer]");
    await expect(footer.getByRole("link", { name: /020 8424 8686/ }).first()).toHaveAttribute("href", "tel:+442084248686");
    await expect(footer).toContainText("77 High Street");
    await expect(footer).toContainText("HA3 5DQ");
    for (const name of ["Privacy", "Terms", "Fees"]) {
      const link = footer.getByRole("link", { name: new RegExp(name, "i") }).first();
      const href = await link.getAttribute("href");
      expect(href).toBeTruthy();
      expect((await request.get(href!)).status(), `${name} page`).toBe(200);
    }
  });

  test("pages stay usable with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // The film is skipped; the still poster stays.
    await expect(page.locator("section[aria-label=Introduction] video")).toHaveCount(0);
    await expect(page.locator("section[aria-label=Introduction] img").first()).toBeVisible();
  });
});
