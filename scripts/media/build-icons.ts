/**
 * Builds the PNG app icons listed in the web manifest (src/app/manifest.ts) from
 * src/app/icon.svg: 192 and 512 pixel icons, and a 512 pixel "maskable" icon whose
 * mark sits inside the safe zone that Android crops to a circle or squircle.
 *
 *   npx tsx scripts/media/build-icons.ts
 */
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(__dirname, "../..");
const outDir = path.join(root, "public/icons");

async function main() {
  const svg = await readFile(path.join(root, "src/app/icon.svg"), "utf8");
  await mkdir(outDir, { recursive: true });

  for (const size of [192, 512]) {
    await sharp(Buffer.from(svg), { density: 300 }).resize(size, size).png().toFile(path.join(outDir, `icon-${size}.png`));
  }

  // Maskable: square, edge-to-edge background, the mark scaled to 80% and centred.
  const mark = /<path[\s\S]*?\/>/.exec(svg)?.[0];
  const fill = /<rect[^>]*fill="([^"]+)"/.exec(svg)?.[1] ?? "#5B093F";
  if (!mark) throw new Error("No <path> found in icon.svg");
  const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${fill}"/><g transform="translate(51.2 51.2) scale(0.8)">${mark}</g></svg>`;
  await sharp(Buffer.from(maskable), { density: 300 }).resize(512, 512).png().toFile(path.join(outDir, "icon-maskable-512.png"));

  console.log("wrote public/icons/icon-192.png, icon-512.png, icon-maskable-512.png");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
