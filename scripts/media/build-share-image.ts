/**
 * Builds the default social share image (public/og/major-estates.jpg, 1200 x 630).
 *
 * Shown when a page other than a listing is shared on social networks or in messaging
 * apps (listings use their own first photo). It is laid out in HTML with the site's
 * own fonts and logo, rendered in headless Chromium, and saved as a JPEG.
 *
 *   npx tsx scripts/media/build-share-image.ts
 */
import { chromium } from "@playwright/test";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(__dirname, "../..");
const out = path.join(root, "public/og/major-estates.jpg");
const WIDTH = 1200;
const HEIGHT = 630;

async function dataUrl(file: string, type: string) {
  return `data:${type};base64,${(await readFile(path.join(root, file))).toString("base64")}`;
}

async function main() {
  const [display, displayItalic, sans, photo, wordmark] = await Promise.all([
    dataUrl("src/fonts/cormorant-garamond-latin-wght-normal.woff2", "font/woff2"),
    dataUrl("src/fonts/cormorant-garamond-latin-wght-italic.woff2", "font/woff2"),
    dataUrl("src/fonts/manrope-latin-wght-normal.woff2", "font/woff2"),
    dataUrl("public/media/stock/modern-home-dusk-2-lg.webp", "image/webp"),
    readFile(path.join(root, "public/brand/major-wordmark.svg"), "utf8"),
  ]);

  const html = `<!doctype html><html><head><style>
    @font-face { font-family: Display; src: url(${display}) format("woff2"); font-weight: 300 700; font-style: normal; }
    @font-face { font-family: Display; src: url(${displayItalic}) format("woff2"); font-weight: 300 700; font-style: italic; }
    @font-face { font-family: Sans; src: url(${sans}) format("woff2"); font-weight: 200 800; }
    * { margin: 0; box-sizing: border-box; }
    body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; background: #18020f; color: #fff; font-family: Sans, sans-serif; }
    .photo { position: absolute; inset: 0; background: url(${photo}) 68% 58% / cover no-repeat; }
    .shade { position: absolute; inset: 0; background:
      linear-gradient(90deg, rgba(24,2,15,.97) 0%, rgba(24,2,15,.9) 36%, rgba(24,2,15,.45) 66%, rgba(24,2,15,.12) 100%),
      linear-gradient(0deg, rgba(24,2,15,.55) 0%, rgba(24,2,15,0) 45%); }
    .copy { position: absolute; inset: 0; padding: 68px 76px 64px; display: flex; flex-direction: column; }
    .mark { width: 238px; color: #fff; }
    .mark svg { display: block; width: 100%; height: auto; }
    .eyebrow { margin-top: auto; font-size: 15px; font-weight: 600; letter-spacing: .24em; text-transform: uppercase; color: rgba(255,255,255,.72); }
    h1 { margin-top: 22px; font-family: Display, serif; font-weight: 300; font-size: 76px; line-height: .98; letter-spacing: -.01em; max-width: 10.5em; }
    h1 em { font-style: italic; color: #e4c6d6; }
    .foot { margin-top: 40px; display: flex; align-items: center; gap: 18px; font-size: 19px; font-weight: 500; color: rgba(255,255,255,.86); }
    .rule { width: 56px; height: 1px; background: rgba(255,255,255,.55); }
  </style></head><body>
    <div class="photo"></div><div class="shade"></div>
    <div class="copy">
      <div class="mark">${wordmark}</div>
      <p class="eyebrow">Independent estate &amp; letting agents</p>
      <h1>Find Your Place in Something <em>Extraordinary.</em></h1>
      <p class="foot"><span class="rule"></span>Wealdstone, Harrow &nbsp;·&nbsp; 020 8424 8686</p>
    </div>
  </body></html>`;

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ type: "png" });
    await mkdir(path.dirname(out), { recursive: true });
    const info = await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
    console.log(`wrote ${path.relative(root, out)} (${info.width} x ${info.height}, ${Math.round(info.size / 1024)} KB)`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
