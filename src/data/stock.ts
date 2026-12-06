/**
 * Licensed stock photography (Unsplash License) used for mood and illustration.
 * These are never presented as Major Estates listings. Sources: /credits.
 */
import type { PropertyImage } from "@/types/property";
import stock from "./stock.generated.json";

export type StockName = keyof typeof stock;

export function stockImage(name: StockName): PropertyImage & { sourceUrl: string } {
  return stock[name];
}

export function allStockImages() {
  return Object.entries(stock).map(([name, image]) => ({ name: name as StockName, ...image }));
}
