/**
 * HTML parsing for the Major Estates website (Property Jungle platform).
 *
 * Selectors were taken from the live markup in December 2026. If the agent's
 * website template changes, the importer fails loudly (see `assertParsed`) rather
 * than producing half-empty listings.
 */
import * as cheerio from "cheerio";
import type { AnyNode, Element } from "domhandler";
import { SOURCE_BASE } from "./config";

export interface RawCard {
  id: string;
  href: string;
  order: number;
  banner: string | null;
  heading: string | null;
  price: string | null;
}

export type RawBlock = { type: "p"; text: string } | { type: "heading"; text: string } | { type: "list"; items: string[] };

export interface RawListing {
  id: string;
  statusLabel: string | null;
  propertyType: string | null;
  tenure: string | null;
  address: string | null;
  priceText: string;
  price: number | null;
  feesApply: boolean;
  bedrooms: number | null;
  bathrooms: number | null;
  receptions: number | null;
  features: string[];
  description: RawBlock[];
  imageIndexes: number[];
  floorplans: string[];
  brochure: string | null;
  epc: string | null;
  virtualTour: string | null;
  otherButtons: Record<string, string[]>;
  coords: { lat: number; lng: number } | null;
  ogTitle: string | null;
  ogDescription: string | null;
}

const BLOCK_TAGS = new Set(["p", "div", "ul", "ol", "h1", "h2", "h3", "h4", "h5", "h6", "table", "blockquote"]);
const HEADINGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

/**
 * Some lettings text reaches the source site double-encoded (UTF-8 bytes read as
 * Latin-1), e.g. "cafÃ©s" for "cafés". Re-decode only runs that form valid UTF-8.
 */
export function fixMojibake(text: string): string {
  return text.replace(/[Â-ô][\u0080-¿]{1,3}/g, (run) => {
    const bytes = Buffer.from(run, "latin1");
    const decoded = bytes.toString("utf8");
    return decoded.includes("�") || decoded.length >= run.length ? run : decoded;
  });
}

/** Collapse whitespace and remove invisible characters, as a browser would render it. */
export function clean(text: string | null | undefined): string {
  return fixMojibake(text ?? "")
    .replace(/ /g, " ")
    .replace(/[​‌‍﻿]/g, "")
    .replace(/[\u0080-\u009f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function parsePrice(text: string): number | null {
  const m = text.match(/£\s?([\d,]+(?:\.\d+)?)/);
  return m ? Math.round(Number(m[1].replace(/,/g, ""))) : null;
}

function isElement(node: AnyNode): node is Element {
  return node.type === "tag" || node.type === "script" || node.type === "style";
}

/** Text content of a node. `sep` joins text runs (like BeautifulSoup's get_text(sep)). */
function textOf(node: AnyNode, sep = ""): string {
  const runs: string[] = [];
  const walk = (n: AnyNode) => {
    if (n.type === "text") runs.push((n as unknown as { data: string }).data);
    else if (isElement(n) && n.name !== "script" && n.name !== "style") n.children.forEach(walk);
  };
  walk(node);
  return runs.join(sep);
}

/** Text of an inline container, split into lines on <br>. */
function inlineLines(node: Element): string[] {
  const lines: string[] = [];
  let buf = "";
  const walk = (n: AnyNode) => {
    if (isElement(n)) {
      if (n.name === "br") {
        lines.push(clean(buf));
        buf = "";
        return;
      }
      if (n.name === "script" || n.name === "style") return;
      n.children.forEach(walk);
    } else if (n.type === "text") {
      buf += (n as unknown as { data: string }).data;
    }
  };
  node.children.forEach(walk);
  lines.push(clean(buf));
  return lines.filter(Boolean);
}

function hasDescendant(node: Element, names: Set<string>): boolean {
  return node.children.some((c) => isElement(c) && (names.has(c.name) || hasDescendant(c, names)));
}

/** Convert a run of sibling nodes into typed blocks: paragraph | list | heading. */
export function fragmentBlocks(nodes: AnyNode[]): RawBlock[] {
  const blocks: RawBlock[] = [];
  let buf = "";
  const flush = () => {
    const text = clean(buf);
    buf = "";
    if (text) blocks.push({ type: "p", text });
  };
  const nonParagraphBlocks = new Set([...BLOCK_TAGS].filter((t) => t !== "p"));

  for (const node of nodes) {
    if (node.type === "text") {
      buf += (node as unknown as { data: string }).data;
      continue;
    }
    if (!isElement(node)) continue;
    const name = node.name;
    if (name === "script" || name === "style") continue;
    if (name === "br") {
      flush();
      continue;
    }
    if (name === "ul" || name === "ol") {
      flush();
      const items: string[] = [];
      const collect = (n: AnyNode) => {
        if (!isElement(n)) return;
        if (n.name === "li") items.push(clean(textOf(n, " ")));
        else n.children.forEach(collect);
      };
      node.children.forEach(collect);
      const kept = items.filter(Boolean);
      if (kept.length) blocks.push({ type: "list", items: kept });
      continue;
    }
    if (HEADINGS.has(name)) {
      flush();
      const text = clean(textOf(node, " "));
      if (text) blocks.push({ type: "heading", text });
      continue;
    }
    if (name === "p" || name === "div" || name === "blockquote") {
      flush();
      if (name === "div" && hasDescendant(node, nonParagraphBlocks)) {
        blocks.push(...fragmentBlocks(node.children));
      } else {
        for (const line of inlineLines(node)) blocks.push({ type: "p", text: line });
      }
      continue;
    }
    // inline element (strong, em, span, a ...)
    buf += textOf(node);
  }
  flush();

  // Promote short section labels ("Key Information", "Layout:") to headings.
  // Data lines with digits or prices ("Service Charge: £955.00") stay paragraphs.
  for (let i = 0; i < blocks.length - 1; i++) {
    const b = blocks[i];
    if (b.type !== "p") continue;
    const t = b.text;
    if (!t || t.length > 48 || /[.!?)]$/.test(t) || /[\d£]/.test(t)) continue;
    const isLabel = t.endsWith(":") || t.split(/\s+/).length <= 5 || blocks[i + 1].type === "list";
    if (isLabel) blocks[i] = { type: "heading", text: t.replace(/:$/, "").trim() };
  }
  return blocks;
}

function descriptionNodes($: cheerio.CheerioAPI, tab: Element): AnyNode[] {
  const titleBox = $(tab).find("div.Title-descriptionBox2").get(0);
  if (!titleBox) return [];
  const out: AnyNode[] = [];
  for (let n = titleBox.next; n; n = n.next) {
    if (isElement(n)) {
      if (n.name === "hr") break;
      if ($(n).find("strong").length && clean($(n).text()).toLowerCase().startsWith("disclaimer")) break;
    }
    out.push(n);
  }
  return out;
}

const absolute = (href: string) => (href.startsWith("/") ? SOURCE_BASE + href : href);

export function parseDetail(html: string, id: string): RawListing {
  const $ = cheerio.load(html);
  const meta = (prop: string) => $(`meta[property="${prop}"]`).attr("content") ?? null;

  const statusLabel = clean($(".banner-result").first().text()) || null;
  const propertyType = clean($(".TitleContent h5.subtitle-margin").first().text()) || null;
  const address = clean($(".TitleContent h3").first().text()).replace(/\s*\.$/, "").trim() || null;
  const priceFull = clean($(".gallery-slide-desc-price").first().text());
  const feesApply = /Fees Apply/i.test(priceFull);
  const priceText = priceFull.replace(/,?\s*Fees Apply\s*$/i, "").replace(/,\s*$/, "").trim();

  const tab = $("#tab-property").get(0);
  const ticks = tab ? $(tab).find("ul").first().find("li").map((_, li) => clean($(li).text())).get() : [];
  const tenure = ticks.find((t) => /^(freehold|leasehold|share of freehold|commonhold)$/i.test(t)) ?? null;

  let features: string[] = [];
  if (tab) {
    const h = $(tab).find("h4").filter((_, el) => /Property Features/.test($(el).text())).first();
    if (h.length) {
      const ul = h.nextAll("ul").first();
      features = ul.find("li").map((_, li) => clean(textOf(li, " "))).get().filter(Boolean);
    }
  }
  const description = tab ? fragmentBlocks(descriptionNodes($, tab)) : [];

  const params: Record<string, number | null> = { Bedrooms: null, Bathrooms: null, "Reception Rooms": null };
  $(".details-parameters-cont").each((_, el) => {
    const name = clean($(el).find(".details-parameters-name").text());
    const val = clean($(el).find(".details-parameters-val").text());
    if (name in params && params[name] === null && /^\d+$/.test(val)) params[name] = Number(val);
  });

  const imageIndexes: number[] = [];
  $('img[itemprop="image"]').each((_, img) => {
    const m = ($(img).attr("src") ?? "").match(/\/resize\/[^/]+\/(\d+)\//);
    if (m && !imageIndexes.includes(Number(m[1]))) imageIndexes.push(Number(m[1]));
  });

  const buttons: Record<string, string[]> = {};
  $(".ButtonsBox a").each((_, a) => {
    const span = $(a).find("span").first();
    const label = clean(span.length ? span.text() : $(a).text());
    const href = $(a).attr("href");
    if (!href || href === "#") return;
    (buttons[label] ??= []).push(absolute(href));
  });

  const coordsMatch = html.match(/place\?key=[^&"]+&q=(-?\d+\.\d+)%2C(-?\d+\.\d+)/);
  const coords = coordsMatch
    ? { lat: Math.round(Number(coordsMatch[1]) * 1e6) / 1e6, lng: Math.round(Number(coordsMatch[2]) * 1e6) / 1e6 }
    : null;

  const known = new Set(["Floorplan", "Floorplans", "Brochure", "EPC", "Arrange Viewing", "Virtual Tour", "Video Tour"]);
  return {
    id,
    statusLabel,
    propertyType,
    tenure,
    address,
    priceText,
    price: parsePrice(priceText),
    feesApply,
    bedrooms: params["Bedrooms"],
    bathrooms: params["Bathrooms"],
    receptions: params["Reception Rooms"],
    features,
    description,
    imageIndexes,
    floorplans: [...(buttons["Floorplan"] ?? []), ...(buttons["Floorplans"] ?? [])],
    brochure: buttons["Brochure"]?.[0] ?? null,
    epc: buttons["EPC"]?.[0] ?? null,
    virtualTour: buttons["Virtual Tour"]?.[0] ?? buttons["Video Tour"]?.[0] ?? null,
    otherButtons: Object.fromEntries(Object.entries(buttons).filter(([k]) => !known.has(k))),
    coords,
    ogTitle: meta("og:title"),
    ogDescription: clean(meta("og:description")) || null,
  };
}

/** Listing cards on a search results page, in the agent's order. */
export function parseCards(html: string): RawCard[] {
  const $ = cheerio.load(html);
  const cards: RawCard[] = [];
  $(".grid-offer-col").each((order, col) => {
    const link = $(col)
      .find("a[href]")
      .filter((_, a) => {
        const href = $(a).attr("href") ?? "";
        return href.startsWith("/property-details/") && !href.includes("arrange-viewing");
      })
      .first();
    const href = link.attr("href");
    if (!href) return;
    const id = href.match(/^\/property-details\/([^/]+)\//)?.[1];
    if (!id) return;
    cards.push({
      id,
      href,
      order,
      banner: clean($(col).find(".banner").first().text()) || null,
      heading: clean($(col).find("h4.grid-offer-title").first().text()) || null,
      price: clean($(col).find(".grid-price-label").first().text()) || null,
    });
  });
  return cards;
}

/** Every distinct listing link on a search page (used to cross-check pagination). */
export function detailLinks(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/href="(\/property-details\/[^"]+)"/g)) {
    if (!m[1].includes("arrange-viewing") && !out.includes(m[1])) out.push(m[1]);
  }
  return out;
}

/** Throw if a parsed listing is missing fields every listing on the source has. */
export function assertParsed(raw: RawListing): void {
  const missing = (["statusLabel", "propertyType", "address", "priceText"] as const).filter((k) => !raw[k]);
  if (!raw.imageIndexes.length) missing.push("images" as never);
  if (missing.length) {
    throw new Error(
      `Listing ${raw.id}: could not find ${missing.join(", ")}. The source template may have changed; ` +
        `update the selectors in scripts/import/parse.ts.`,
    );
  }
}
