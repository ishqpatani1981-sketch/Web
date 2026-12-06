import type { Locator, Page } from "@playwright/test";
import { PAGE_SIZE, parseSearchParams, searchProperties } from "../src/lib/property-search";
import { expect, listings, test } from "./support";

/** What the search should show for a query string, worked out with the same rules the page uses. */
function expected(query: string) {
  return searchProperties(listings, parseSearchParams(new URLSearchParams(query)));
}

const form = (page: Page) => page.getByRole("search", { name: "Property search" });
const status = (page: Page) => page.getByRole("status").filter({ hasText: /\bpropert(y|ies)\b/ });

async function expectCount(page: Page, query: string) {
  const { total, items } = expected(query);
  await expect(status(page)).toContainText(`${total} ${total === 1 ? "property" : "properties"}`);
  if (total > items.length) await expect(status(page)).toContainText(`showing ${items.length}`);
  return expected(query);
}

/** Listing addresses in the order the result cards show them. */
async function shownSlugs(results: Locator) {
  const hrefs = await results.locator('a[href^="/properties/"]').evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  return hrefs.filter((href, i) => href !== hrefs[i - 1]).map((href) => href!.replace("/properties/", ""));
}

const resultsList = (page: Page) => page.locator("section").filter({ has: page.getByRole("heading", { name: "Results" }) }).locator("ul").first();

test.describe("property search", () => {
  test("lists every home by default and pages through them", async ({ page }) => {
    await page.goto("/properties");
    const all = await expectCount(page, "");
    expect(all.total).toBe(listings.length);
    await expect.poll(() => shownSlugs(resultsList(page))).toEqual(all.items.map((p) => p.slug));

    await page.getByRole("link", { name: "Show more properties" }).click();
    await expect(page).toHaveURL(/[?&]page=2\b/);
    const more = await expectCount(page, "page=2");
    expect(more.items).toHaveLength(Math.min(PAGE_SIZE * 2, listings.length));
    // Keyboard users carry on from the first newly shown home.
    await expect(page.locator(":focus")).toHaveAttribute("href", `/properties/${more.items[PAGE_SIZE].slug}`);
  });

  test("switches between buying and renting", async ({ page }) => {
    await page.goto("/properties");
    await form(page).locator("label").filter({ hasText: /^Buy$/ }).click();
    await expect(page).toHaveURL(/\/properties\?type=sale$/);
    await expectCount(page, "type=sale");

    await form(page).locator("label").filter({ hasText: /^Rent$/ }).click();
    await expect(page).toHaveURL(/\/properties\?type=rent$/);
    await expectCount(page, "type=rent");
  });

  test("needs Buy or Rent before a price range can be set", async ({ page }) => {
    await page.goto("/properties");
    await expect(form(page).getByLabel("Min price")).toBeDisabled();
    await expect(form(page).getByText(/Choose Buy or Rent to set a price range/)).toBeVisible();
    // A price in the address is ignored without a listing type, rather than mixing sale prices and rents.
    await page.goto("/properties?maxPrice=300000");
    await expectCount(page, "");
  });

  test("filters by price, bedrooms, type and location together", async ({ page }) => {
    await page.goto("/properties?type=sale");
    await form(page).getByLabel("Max price").selectOption("500000");
    await expect(page).toHaveURL(/maxPrice=500000/);
    await expectCount(page, "type=sale&maxPrice=500000");

    await form(page).getByLabel("Min price").selectOption("200000");
    await expect(page).toHaveURL(/minPrice=200000/);
    const priced = await expectCount(page, "type=sale&minPrice=200000&maxPrice=500000");
    for (const p of priced.items) expect(p.price).not.toBeNull();

    await form(page).getByLabel("Bedrooms").selectOption("2");
    await expect(page).toHaveURL(/beds=2/);
    await expectCount(page, "type=sale&minPrice=200000&maxPrice=500000&beds=2");

    await page.goto("/properties?type=rent");
    await form(page).getByLabel("Property type").selectOption("flat");
    await expect(page).toHaveURL(/category=flat/);
    await expectCount(page, "type=rent&category=flat");

    await form(page).getByLabel("Location").fill("Harrow");
    await expect(page).toHaveURL(/location=Harrow/);
    const harrowFlats = await expectCount(page, "type=rent&category=flat&location=Harrow");
    await expect.poll(() => shownSlugs(resultsList(page))).toEqual(harrowFlats.items.map((p) => p.slug));
  });

  test("sorts by price", async ({ page }) => {
    await page.goto("/properties?type=sale");
    await page.getByLabel("Sort by").selectOption("price-asc");
    await expect(page).toHaveURL(/sort=price-asc/);
    const cheapestFirst = expected("type=sale&sort=price-asc");
    await expect.poll(() => shownSlugs(resultsList(page))).toEqual(cheapestFirst.items.map((p) => p.slug));
    const prices = cheapestFirst.items.map((p) => p.price ?? Infinity);
    expect([...prices].sort((a, b) => a - b)).toEqual(prices);

    await page.getByLabel("Sort by").selectOption("price-desc");
    await expect.poll(() => shownSlugs(resultsList(page))).toEqual(expected("type=sale&sort=price-desc").items.map((p) => p.slug));
  });

  test("keeps the search in the address, so reloading and sharing work", async ({ page }) => {
    await page.goto("/properties?type=rent&beds=1&sort=price-desc");
    await page.reload();
    await expect(form(page).getByLabel("Bedrooms")).toHaveValue("1");
    await expect(page.getByLabel("Sort by")).toHaveValue("price-desc");
    await expectCount(page, "type=rent&beds=1&sort=price-desc");
  });

  test("explains an empty search and clears it", async ({ page }) => {
    await page.goto("/properties?type=sale&location=Atlantis");
    await expect(page.getByText("No properties match your search")).toBeVisible();
    await expectCount(page, "type=sale&location=Atlantis");

    // Clearing keeps the choice of buying or renting; it is a mode, not a filter.
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page).toHaveURL(/\/properties\?type=sale$/);
    await expect(form(page).getByLabel("Location")).toHaveValue("");
    await expectCount(page, "type=sale");
  });

  test("the header's Buy and Rent links open the matching search", async ({ page }) => {
    await page.goto("/");
    await page.locator("header[data-site-header]").getByRole("link", { name: "Rent", exact: true }).click();
    await expect(page).toHaveURL(/\/properties\?type=rent$/);
    await expectCount(page, "type=rent");
  });
});
