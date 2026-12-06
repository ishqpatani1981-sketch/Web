/**
 * Download the licensed stock photographs listed in stock-sources.json and publish
 * WebP variants to public/media/stock/<name>-{sm,lg,xl}.webp (800 / 1600 / 2400px).
 * Also writes src/data/stock.generated.json with dimensions and blur placeholders.
 *
 *   npx tsx scripts/media/build-stock.ts
 */
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

interface Source {
  name: string;
  unsplashId: string;
  alt: string;
}

const ROOT = process.cwd();
const CACHE = path.join(ROOT, ".cache/stock");
const OUT = path.join(ROOT, "public/media/stock");
const VARIANTS = [
  { suffix: "sm", width: 800, quality: 72 },
  { suffix: "lg", width: 1600, quality: 76 },
  { suffix: "xl", width: 2400, quality: 74 },
];

async function exists(file: string) {
  try {
    return (await stat(file)).size > 0;
  } catch {
    return false;
  }
}

async function main() {
  const { photos } = JSON.parse(await readFile(path.join(ROOT, "scripts/media/stock-sources.json"), "utf8")) as { photos: Source[] };
  await mkdir(CACHE, { recursive: true });
  await mkdir(OUT, { recursive: true });
  const manifest: Record<string, { src: string; width: number; height: number; alt: string; blurDataURL: string; sourceUrl: string }> = {};

  for (const p of photos) {
    const original = path.join(CACHE, `${p.name}.jpg`);
    const sourceUrl = `https://images.unsplash.com/photo-${p.unsplashId}`;
    if (!(await exists(original))) {
      const res = await fetch(`${sourceUrl}?w=2560&q=85&fm=jpg&fit=max`);
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${p.name}`);
      await writeFile(original, Buffer.from(await res.arrayBuffer()));
    }
    let width = 0;
    let height = 0;
    for (const v of VARIANTS) {
      const out = path.join(OUT, `${p.name}-${v.suffix}.webp`);
      const info = await sharp(original).rotate().resize({ width: v.width, withoutEnlargement: true }).webp({ quality: v.quality, effort: 5 }).toFile(out);
      if (info.width >= width) ({ width, height } = info);
    }
    const blur = await sharp(original).resize(16, 16, { fit: "inside" }).webp({ quality: 40 }).toBuffer();
    manifest[p.name] = {
      src: `/media/stock/${p.name}.webp`,
      width,
      height,
      alt: p.alt,
      blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
      sourceUrl,
    };
    console.log(`[stock] ${p.name} ${width}x${height}`);
  }
  await writeFile(path.join(ROOT, "src/data/stock.generated.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
