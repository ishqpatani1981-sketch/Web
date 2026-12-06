import { test as base, expect, type ConsoleMessage, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Property } from "../src/types/property";

/** The imported listings, as the site serves them. */
export const listings: Property[] = JSON.parse(readFileSync(path.join(__dirname, "../src/data/listings.generated.json"), "utf8"));

export const listingBy = (predicate: (p: Property) => boolean): Property => {
  const found = listings.find(predicate);
  if (!found) throw new Error("No listing matches the test's needs; the dataset has changed.");
  return found;
};

/**
 * Every test fails on a console error or uncaught exception from the site. Errors from
 * third-party embeds (the OpenStreetMap frame, which may be unreachable offline) are left out.
 * A test that expects an error (a 404 page logs the 404) can remove it from `consoleErrors`.
 *
 * Each test also gets its own X-Forwarded-For address, so the enquiry forms' per-visitor
 * rate limit (five messages in ten minutes) is never shared between tests or runs.
 */
export const test = base.extend<{ consoleErrors: string[] }>({
  // (Fixture callbacks are named `provide` rather than Playwright's usual `use`, which the React lint rules mistake for React's use().)
  extraHTTPHeaders: async ({}, provide) => {
    await provide({ "X-Forwarded-For": `2001:db8::${randomBytes(4).toString("hex").replace(/(.{4})/, "$1:")}` });
  },
  consoleErrors: [
    async ({ page, baseURL }, provide) => {
      const errors: string[] = [];
      const ownSite = (message: ConsoleMessage) => {
        const url = message.location()?.url ?? "";
        return !url || url.startsWith(baseURL ?? "http://localhost");
      };
      page.on("console", (message) => {
        if (message.type() === "error" && ownSite(message)) errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));
      await provide(errors);
      expect(errors, "console errors or uncaught exceptions").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Scrolls to the bottom in steps so scroll-triggered reveals run, then back to the top. */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.6);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    window.scrollTo(0, 0);
  });
  // Let the last reveal animations finish.
  await page.waitForTimeout(1200);
}
