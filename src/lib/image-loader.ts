"use client";

/**
 * next/image loader for pre-optimised media.
 *
 * Images under /media/ are published as WebP variants next to a virtual path:
 *   /media/listings/2389/03.webp  ->  03-sm.webp (800px) | 03-lg.webp (1600px)
 *   /media/stock/kitchen.webp     ->  kitchen-sm.webp | kitchen-lg.webp | kitchen-xl.webp (2400px)
 * Anything else is returned untouched.
 */
export default function mediaLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  const match = /^(\/media\/.+)\.webp$/.exec(src);
  if (!match) return src;
  const hasXl = src.startsWith("/media/stock/");
  const variant = width <= 800 ? "sm" : width <= 1600 || !hasXl ? "lg" : "xl";
  return `${match[1]}-${variant}.webp`;
}
