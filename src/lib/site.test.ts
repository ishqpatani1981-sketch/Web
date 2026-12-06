/**
 * Unit tests for the site address and the search-engine switch. Run with `npm test`.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isIndexable, resolveSiteUrl } from "./site";

describe("site address", () => {
  it("uses NEXT_PUBLIC_SITE_URL when set, without a trailing slash", () => {
    assert.equal(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://www.example.co.uk/", VERCEL_ENV: "preview", VERCEL_URL: "x.vercel.app" }), "https://www.example.co.uk");
  });
  it("uses the production domain for a Vercel production build", () => {
    assert.equal(resolveSiteUrl({ VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "site.vercel.app", VERCEL_URL: "site-abc123.vercel.app" }), "https://site.vercel.app");
  });
  it("uses a preview's own address so its links and share images work", () => {
    assert.equal(resolveSiteUrl({ VERCEL_ENV: "preview", VERCEL_PROJECT_PRODUCTION_URL: "site.vercel.app", VERCEL_BRANCH_URL: "site-git-branch.vercel.app", VERCEL_URL: "site-abc123.vercel.app" }), "https://site-git-branch.vercel.app");
    assert.equal(resolveSiteUrl({ VERCEL_ENV: "preview", VERCEL_URL: "site-abc123.vercel.app" }), "https://site-abc123.vercel.app");
  });
  it("falls back to localhost", () => {
    assert.equal(resolveSiteUrl({}), "http://localhost:3000");
  });
});

describe("search engine indexing", () => {
  it("stays off until the real domain is configured", () => {
    assert.equal(isIndexable({}), false);
    assert.equal(isIndexable({ VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "site.vercel.app" }), false);
  });
  it("is on for a production build on the configured domain", () => {
    assert.equal(isIndexable({ NEXT_PUBLIC_SITE_URL: "https://www.example.co.uk" }), true);
    assert.equal(isIndexable({ NEXT_PUBLIC_SITE_URL: "https://www.example.co.uk", VERCEL_ENV: "production" }), true);
  });
  it("is never on for previews", () => {
    assert.equal(isIndexable({ NEXT_PUBLIC_SITE_URL: "https://www.example.co.uk", VERCEL_ENV: "preview" }), false);
    assert.equal(isIndexable({ NEXT_PUBLIC_SITE_URL: "https://www.example.co.uk", VERCEL_ENV: "development" }), false);
  });
});
