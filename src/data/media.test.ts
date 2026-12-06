import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { Property } from "../types/property";

/**
 * Every photo, floorplan, EPC image and share image a listing refers to is published in
 * public/, in each size the image loader asks for (src/lib/image-loader.ts), so no listing
 * shows a broken image.
 */
const root = process.cwd();
const listings: Property[] = JSON.parse(readFileSync(path.join(root, "src/data/listings.generated.json"), "utf8"));
const published = (url: string) => existsSync(path.join(root, "public", url));
const variants = (src: string) => ["sm", "lg"].map((size) => src.replace(/\.webp$/, `-${size}.webp`));

describe("listing media", () => {
  it("publishes both sizes of every photo and floorplan", () => {
    const missing: string[] = [];
    for (const p of listings) {
      for (const image of [...p.images, ...p.floorplans]) {
        assert.match(image.src, /^\/media\/listings\/.+\.webp$/, `${p.id}: unexpected image path ${image.src}`);
        missing.push(...variants(image.src).filter((file) => !published(file)));
      }
    }
    assert.deepEqual(missing, []);
  });

  it("publishes each listing's share image and any EPC image it shows", () => {
    const missing: string[] = [];
    for (const p of listings) {
      if (!published(p.shareImage.src)) missing.push(p.shareImage.src);
      if (p.epc?.image) missing.push(...variants(p.epc.image.src).filter((file) => !published(file)));
    }
    assert.deepEqual(missing, []);
  });

  it("gives every photo a description", () => {
    for (const p of listings) for (const image of p.images) assert.ok(image.alt.trim(), `${p.id}: photo without alt text`);
  });
});
