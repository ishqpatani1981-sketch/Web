import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { listingSlugs, MISSING_LISTING_SLUG } from "./listing-slugs";

const read = (file: string) => JSON.parse(readFileSync(path.join(process.cwd(), "src/data", file), "utf8"));

describe("listing slugs for the proxy", () => {
  it("match the imported listings exactly", () => {
    const listings: Array<{ slug: string }> = read("listings.generated.json");
    assert.deepEqual(read("listing-slugs.generated.json"), listings.map((p) => p.slug));
    assert.equal(listingSlugs.size, listings.length);
  });

  it("never collide with the not-found slug", () => {
    for (const slug of listingSlugs) assert.match(slug, /-\d+$/);
    assert.equal(listingSlugs.has(MISSING_LISTING_SLUG), false);
  });
});
