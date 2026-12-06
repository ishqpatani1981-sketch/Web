import { eq, inArray } from 'drizzle-orm';
import type { DB } from './index';
import * as schema from './schema';

/**
 * Real Pens Outlet products supplied by the owner (with the owner's own photography).
 *
 * Unlike the demo catalogue these are NOT placeholder products, but some details are still
 * awaiting the owner: the price is a clearly-labelled placeholder (`priceIsPlaceholder`, never
 * purchasable on the live shop) and every unknown fact reads "To be confirmed". Nothing here
 * states a material, size, warranty or claim that the photographs do not show.
 *
 * Added once per database (tracked by a marker row), so deleting or editing them in the admin
 * is permanent — they are never re-created.
 */
export const CATALOGUE_ADDITIONS_KEY = '_catalogue:owner-products-1';

const TBC = 'To be confirmed';

const GIFT_SETS = {
  slug: 'gift-sets',
  name: 'Gift Sets',
  description: 'Presentation-boxed pairings of notebook and pen, ready to give.',
  imageUrl: '/images/products/black-autograph-gift-set-1.jpg',
  imageAlt: 'The Black Autograph Gift Set: a black notebook and black pen resting on its presentation box',
};

export function ownerProducts(categoryIds: { giftSets: string | null; pens: string | null }) {
  return [
    {
      slug: 'black-autograph-gift-set',
      name: 'Black Autograph Gift Set',
      categoryId: categoryIds.giftSets,
      shortDescription: 'A black notebook and matching black pen, presented in an Autograph gift box.',
      description: [
        'A study in black. A textured black notebook — finely ribbed across the cover, with a smooth band and a silver-tone charm on its ribbon marker — paired with a polished black pen with silver-tone trim.',
        'The set arrives in an Autograph presentation box with a geometric pattern and silver script, making it a considered gift for professionals, writers and anyone who keeps a journal.',
        'Lined pages, ready for meeting notes, daily journaling or the first signature on something new.',
      ].join('\n\n'),
      pricePence: 6500,
      priceIsPlaceholder: true,
      stockQuantity: null,
      availability: 'auto',
      condition: 'New',
      brand: TBC,
      penModel: TBC,
      penType: null,
      colour: 'Black with silver-tone details',
      material: TBC,
      dimensions: TBC,
      packaging: 'Autograph presentation gift box',
      specifications: [
        { label: 'In the set', value: 'Notebook, pen and presentation box' },
        { label: 'Notebook pages', value: 'Lined' },
        { label: 'Pen writing system', value: TBC },
        { label: 'Page count', value: TBC },
        { label: 'Warranty', value: TBC },
      ],
      images: [
        { url: '/images/products/black-autograph-gift-set-1.jpg', alt: 'Black Autograph Gift Set: textured black notebook and black pen on the patterned Autograph presentation box, warm studio light', width: 1254, height: 1254 },
        { url: '/images/products/black-autograph-gift-set-2.jpg', alt: 'The black notebook and pen resting on the Autograph gift box on a light wooden surface', width: 1435, height: 1600 },
        { url: '/images/products/black-autograph-gift-set-3.jpg', alt: 'The notebook open on lined pages with the black and silver pen laid in the centre fold', width: 1599, height: 1600 },
        { url: '/images/products/black-autograph-gift-set-4.jpg', alt: 'Flat lay of the black notebook with pen beside the closed Autograph box with its geometric pattern', width: 1600, height: 1070 },
      ],
      isFeatured: true,
      isBestseller: false,
      isNewArrival: true,
      isOnSale: false,
      isPlaceholder: false,
      status: 'active',
      sortOrder: -2,
      seoTitle: 'Black Autograph Gift Set — notebook and pen',
      seoDescription: 'A textured black notebook and matching black pen with silver-tone details, presented in an Autograph gift box.',
    },
    {
      slug: 'pink-and-silver-premium-pen',
      name: 'Pink & Silver Premium Pen',
      categoryId: categoryIds.pens,
      shortDescription: 'A soft pink barrel, polished silver detailing and a heart-shaped emblem on the clip.',
      description: [
        'Soft, satin pink meets bright polished silver. The barrel narrows gracefully at the waist, framed by a fluted silver cap and a patterned silver band above the tip.',
        'A sweeping silver clip finishes in a decorative heart-shaped emblem — a graceful detail that makes this pen a stylish gift and an everyday writing accessory to be proud of.',
      ].join('\n\n'),
      pricePence: 4500,
      priceIsPlaceholder: true,
      stockQuantity: null,
      availability: 'auto',
      condition: 'New',
      brand: TBC,
      penModel: TBC,
      penType: null,
      colour: 'Pink with polished silver-tone details',
      material: TBC,
      dimensions: TBC,
      packaging: TBC,
      specifications: [
        { label: 'Detailing', value: 'Heart-shaped emblem on the clip' },
        { label: 'Writing system', value: TBC },
        { label: 'Refill / ink', value: TBC },
        { label: 'Warranty', value: TBC },
      ],
      images: [
        { url: '/images/products/pink-silver-premium-pen-1.jpg', alt: 'Pink & Silver Premium Pen standing upright on a reflective black surface, lit against a warm dark backdrop', width: 1600, height: 1600 },
        { url: '/images/products/pink-silver-premium-pen-2.jpg', alt: 'The pink and silver pen among hellebore flowers, olive leaves and drifting petals', width: 1600, height: 900 },
      ],
      isFeatured: true,
      isBestseller: false,
      isNewArrival: true,
      isOnSale: false,
      isPlaceholder: false,
      status: 'active',
      sortOrder: -1,
      seoTitle: 'Pink & Silver Premium Pen',
      seoDescription: 'A pink pen with polished silver detailing and a decorative heart-shaped emblem — a stylish gift and premium writing accessory.',
    },
  ];
}

/** Adds the owner's products once. Safe to call on every start and from several instances. */
export async function ensureCatalogueAdditions(db: DB) {
  const [done] = await db.select({ key: schema.siteSettings.key }).from(schema.siteSettings).where(eq(schema.siteSettings.key, CATALOGUE_ADDITIONS_KEY)).limit(1);
  if (done) return;

  await db.transaction(async (tx) => {
    const claimed = await tx
      .insert(schema.siteSettings)
      .values({ key: CATALOGUE_ADDITIONS_KEY, value: { at: new Date().toISOString() } })
      .onConflictDoNothing({ target: schema.siteSettings.key })
      .returning({ key: schema.siteSettings.key });
    if (!claimed.length) return; // another instance did it

    await tx
      .insert(schema.categories)
      .values({ ...GIFT_SETS, rule: 'manual', sortOrder: 0, showOnHomepage: true, isPlaceholder: false })
      .onConflictDoNothing({ target: schema.categories.slug });
    const cats = await tx
      .select({ id: schema.categories.id, slug: schema.categories.slug })
      .from(schema.categories)
      .where(inArray(schema.categories.slug, ['gift-sets', 'autograph-pens']));
    const id = (slug: string) => cats.find((c) => c.slug === slug)?.id ?? null;

    await tx
      .insert(schema.products)
      .values(ownerProducts({ giftSets: id('gift-sets'), pens: id('autograph-pens') }))
      .onConflictDoNothing({ target: schema.products.slug });
  });
}
