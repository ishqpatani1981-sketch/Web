/**
 * Download listing media from the source and publish optimised WebP variants.
 *
 *   public/media/listings/<folder>/<nn>-sm.webp        800px wide photo
 *   public/media/listings/<folder>/<nn>-lg.webp        1600px wide photo
 *   public/media/listings/<folder>/share.jpg           first photo, 1200 x 630 JPEG for link previews
 *   public/media/listings/<folder>/floorplan-<k>-{sm,lg}.webp
 *   public/media/listings/<folder>/epc-{sm,lg}.webp           EPC graph, when the source hosts it
 *
 * Originals are cached in .cache/import/media so re-running is incremental.
 */
import { copyFile, mkdir, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { PropertyImage } from "../../src/types/property";
import { FLOORPLAN_VARIANTS, MEDIA_CONCURRENCY, PHOTO_VARIANTS, SOURCE_BASE, paths } from "./config";
import { getFile, pool, type CacheOptions } from "./http";

export const mediaFolder = (id: string) => id.toLowerCase();

async function isFresh(output: string, source: string): Promise<boolean> {
  try {
    const [o, s] = await Promise.all([stat(output), stat(source)]);
    return o.size > 0 && o.mtimeMs >= s.mtimeMs;
  } catch {
    return false;
  }
}

async function blurDataURL(file: string): Promise<string> {
  const buf = await sharp(file).resize(16, 16, { fit: "inside" }).webp({ quality: 40 }).toBuffer();
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

/** Write each variant (never upscaling) and return the largest variant's dimensions. */
async function writeVariants(
  source: string,
  outBase: string,
  variants: ReadonlyArray<{ suffix: string; width: number; quality: number }>,
): Promise<{ width: number; height: number; blur: string }> {
  let largest = { width: 0, height: 0 };
  for (const v of variants) {
    const out = `${outBase}-${v.suffix}.webp`;
    if (!(await isFresh(out, source))) {
      await sharp(source)
        .rotate() // honour EXIF orientation
        .resize({ width: v.width, withoutEnlargement: true })
        .webp({ quality: v.quality, effort: 5 })
        .toFile(out);
    }
    const meta = await sharp(out).metadata();
    if ((meta.width ?? 0) >= largest.width) largest = { width: meta.width ?? 0, height: meta.height ?? 0 };
  }
  const blur = await blurDataURL(`${outBase}-${variants[0].suffix}.webp`);
  return { ...largest, blur };
}

/** Link-preview size and shape recommended by the social networks (1.91:1). */
const SHARE = { width: 1200, height: 630 };

/**
 * The first photo as a JPEG cropped to 1.91:1, for social share previews. JPEG because
 * some networks and messaging apps do not preview WebP. Never enlarges a small photo.
 */
async function writeShareImage(source: string, out: string): Promise<{ width: number; height: number }> {
  if (!(await isFresh(out, source))) {
    const meta = await sharp(source).metadata();
    const turned = (meta.orientation ?? 1) >= 5;
    const srcW = (turned ? meta.height : meta.width) ?? SHARE.width;
    const srcH = (turned ? meta.width : meta.height) ?? SHARE.height;
    const ratio = SHARE.width / SHARE.height;
    const cropW = Math.min(srcW, Math.round(srcH * ratio));
    const width = Math.min(SHARE.width, cropW);
    const height = Math.round(width / ratio);
    await sharp(source)
      .rotate()
      .resize(width, height, { fit: "cover", position: "centre" })
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(out);
  }
  const meta = await sharp(out).metadata();
  return { width: meta.width ?? 0, height: meta.height ?? 0 };
}

export interface MediaInput {
  id: string;
  imageIndexes: number[];
  floorplans: string[];
  epc: string | null;
  altBase: string;
}

export interface MediaResult {
  images: PropertyImage[];
  shareImage: { src: string; width: number; height: number };
  floorplans: PropertyImage[];
  epcImage: PropertyImage | null;
  epcExternalUrl: string | null;
  files: string[];
}

export async function processListingMedia(input: MediaInput, opts: CacheOptions, warnings: string[]): Promise<MediaResult> {
  const folder = mediaFolder(input.id);
  const outDir = path.join(paths.publicMedia, folder);
  const cacheDir = path.join(paths.cache, "media");
  await mkdir(outDir, { recursive: true });
  const files: string[] = [];
  const url = (name: string) => `${paths.publicMediaUrl}/${folder}/${name}`;

  const photoJobs = input.imageIndexes.map((n, i) => ({ n, i }));
  const images = await pool(photoJobs, MEDIA_CONCURRENCY, async ({ n, i }) => {
    const nn = String(n).padStart(2, "0");
    const original = await getFile(
      `${SOURCE_BASE}/resize/${input.id}/${n}/0`,
      path.join(cacheDir, "photos", input.id, `${nn}.jpg`),
      opts,
    );
    const { width, height, blur } = await writeVariants(original, path.join(outDir, nn), PHOTO_VARIANTS);
    files.push(...PHOTO_VARIANTS.map((v) => `${nn}-${v.suffix}.webp`));
    return {
      src: url(`${nn}.webp`),
      width,
      height,
      alt: `${input.altBase}: photo ${i + 1} of ${input.imageIndexes.length}`,
      blurDataURL: blur,
    } satisfies PropertyImage;
  });

  // The first photo (already downloaded above) also becomes the share image.
  const first = input.imageIndexes[0];
  if (first === undefined) throw new Error(`${input.id}: listing has no photos`);
  const firstOriginal = path.join(cacheDir, "photos", input.id, `${String(first).padStart(2, "0")}.jpg`);
  const shareImage = { src: url("share.jpg"), ...(await writeShareImage(firstOriginal, path.join(outDir, "share.jpg"))) };
  files.push("share.jpg");

  const floorplans: PropertyImage[] = [];
  for (const [k, fpUrl] of input.floorplans.entries()) {
    const original = await getFile(fpUrl, path.join(cacheDir, "floorplans", input.id, `${String(k).padStart(2, "0")}.jpg`), opts);
    const base = `floorplan-${k}`;
    const { width, height, blur } = await writeVariants(original, path.join(outDir, base), FLOORPLAN_VARIANTS);
    files.push(...FLOORPLAN_VARIANTS.map((v) => `${base}-${v.suffix}.webp`));
    floorplans.push({
      src: url(`${base}.webp`),
      width,
      height,
      alt: `Floorplan${input.floorplans.length > 1 ? ` ${k + 1}` : ""}: ${input.altBase}`,
      blurDataURL: blur,
    });
  }

  let epcImage: PropertyImage | null = null;
  let epcExternalUrl: string | null = null;
  if (input.epc) {
    if (input.epc.startsWith(SOURCE_BASE)) {
      try {
        const original = await getFile(input.epc, path.join(cacheDir, "epc", `${input.id}${path.extname(input.epc) || ".png"}`), opts);
        // EPC graphs are small flat graphics: one lossless file serves both variant names.
        const out = path.join(outDir, "epc-lg.webp");
        if (!(await isFresh(out, original))) {
          await sharp(original).webp({ lossless: true }).toFile(out);
          await copyFile(out, path.join(outDir, "epc-sm.webp"));
        }
        const meta = await sharp(out).metadata();
        files.push("epc-lg.webp", "epc-sm.webp");
        epcImage = {
          src: url("epc.webp"),
          width: meta.width ?? 0,
          height: meta.height ?? 0,
          alt: `Energy Performance Certificate rating graph: ${input.altBase}`,
          blurDataURL: await blurDataURL(out),
        };
      } catch (error) {
        warnings.push(`${input.id}: EPC image could not be downloaded (${(error as Error).message}); linking to it instead`);
        epcExternalUrl = input.epc;
      }
    } else {
      // Hosted by a third party the website does not mirror: link to it.
      epcExternalUrl = input.epc;
    }
  }

  // Remove variants left over from photos the agent has since removed.
  for (const name of await readdir(outDir)) {
    if (!files.includes(name)) await rm(path.join(outDir, name), { force: true });
  }
  return { images, shareImage, floorplans, epcImage, epcExternalUrl, files };
}

/** Delete media folders of listings that are no longer on the source website. */
export async function removeOrphanFolders(keepIds: string[]): Promise<string[]> {
  const keep = new Set(keepIds.map(mediaFolder));
  const removed: string[] = [];
  let entries: string[] = [];
  try {
    entries = await readdir(paths.publicMedia);
  } catch {
    return removed;
  }
  for (const name of entries) {
    if (!keep.has(name)) {
      await rm(path.join(paths.publicMedia, name), { recursive: true, force: true });
      removed.push(name);
    }
  }
  return removed;
}
