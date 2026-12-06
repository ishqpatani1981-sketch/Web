/**
 * The 1600px variant of a published image (see image-loader.ts), with its size.
 * For places that need a plain URL rather than next/image: share tags, structured
 * data and the image sitemap.
 */
export function largeVariant(image: { src: string; width: number; height: number }) {
  const width = Math.min(1600, image.width);
  return { url: image.src.replace(/\.webp$/, "-lg.webp"), width, height: Math.round((image.height * width) / image.width) };
}
