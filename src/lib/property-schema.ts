import { z } from "zod";

/** Runtime schema for generated listing records (mirrors src/types/property.ts). */
const image = z.object({
  src: z.string().startsWith("/"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string().min(1),
  blurDataURL: z.string().startsWith("data:image/"),
});

const block = z.discriminatedUnion("type", [
  z.object({ type: z.literal("p"), text: z.string().min(1) }),
  z.object({ type: z.literal("heading"), text: z.string().min(1) }),
  z.object({ type: z.literal("list"), items: z.array(z.string().min(1)).min(1) }),
]);

export const propertySchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1),
  location: z.object({
    displayAddress: z.string().min(1),
    town: z.string().nullable(),
    postcodeDistrict: z.string().nullable(),
    lat: z.number().min(-90).max(90).nullable(),
    lng: z.number().min(-180).max(180).nullable(),
  }),
  listingType: z.enum(["sale", "rent"]),
  status: z.enum(["for-sale", "under-offer", "sold-stc", "sold", "to-rent", "let-agreed"]),
  statusLabel: z.string().min(1),
  price: z.number().int().nonnegative().nullable(),
  priceLabel: z.string().min(1),
  priceQualifier: z.string().nullable(),
  feesApply: z.boolean(),
  saleMethod: z.string().nullable(),
  bedrooms: z.number().int().nonnegative().nullable(),
  bathrooms: z.number().int().nonnegative().nullable(),
  receptions: z.number().int().nonnegative().nullable(),
  propertyType: z.string().min(1),
  category: z.enum(["house", "flat", "bungalow", "commercial", "other"]),
  tenure: z.string().nullable(),
  summary: z.string(),
  description: z.array(block),
  features: z.array(z.string().min(1)),
  images: z.array(image).min(1),
  shareImage: z.object({
    src: z.string().regex(/^\/media\/.+\.jpg$/),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }),
  floorplans: z.array(image),
  epc: z.object({ image: image.nullable(), externalUrl: z.string().url().nullable() }).nullable(),
  virtualTourUrl: z.string().url().nullable(),
  sourceUrl: z.string().url(),
  sourceOrder: z.number().int().nonnegative(),
});

export const datasetSchema = z.array(propertySchema).superRefine((list, ctx) => {
  const seen = new Map<string, string>();
  for (const p of list) {
    for (const key of [`id:${p.id}`, `slug:${p.slug}`]) {
      if (seen.has(key)) ctx.addIssue({ code: "custom", message: `duplicate ${key}` });
      seen.set(key, p.id);
    }
  }
});
