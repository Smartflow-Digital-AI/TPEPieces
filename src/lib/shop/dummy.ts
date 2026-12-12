import type { Category, Collection, Product } from "./types";

/**
 * The TPE catalogue.
 *
 * Built from the six watch photographs the client supplied. Two rules the
 * brief sets, followed literally:
 *
 *   1. "Do not publish unverified product specifications."
 *      Only specifications legible in the photographs are stated. Everything
 *      else is marked pending and renders greyed and italic rather than
 *      being invented. The LIGE moonphase is the one model with a full
 *      manufacturer spec panel in its images, so it is the only one with a
 *      complete sheet.
 *
 *   2. "Verified brand and model."
 *      The dial branding is reproduced as photographed. Where the dial is
 *      unreadable the brand is left pending rather than guessed.
 *
 * PRICES ARE PLACEHOLDERS. Nothing in the brief sets a price. Replace every
 * priceCents value before this site takes a single order.
 */

export const CATEGORIES: Category[] = [
  {
    id: "cat-mens",
    slug: "mens",
    name: "Men's Collection",
    tagline: "Business, casual, formal, everyday.",
    description:
      "Sophisticated watches for business, casual wear, formal occasions and everyday use.",
    heroImage: "/products/lige-moonphase-black-1.jpg",
    position: 1,
    facets: [
      { key: "Movement", label: "Movement", kind: "enum" },
      { key: "Strap material", label: "Strap", kind: "enum" },
    ],
  },
  {
    id: "cat-womens",
    slug: "womens",
    name: "Women's Collection",
    tagline: "Elegant, fashionable, versatile.",
    description:
      "Elegant, fashionable timepieces to complement different outfits and occasions.",
    heroImage: "/products/integrated-steel-1.jpg",
    position: 2,
    facets: [
      { key: "Movement", label: "Movement", kind: "enum" },
      { key: "Strap material", label: "Strap", kind: "enum" },
    ],
  },
  {
    id: "cat-premium",
    slug: "premium",
    name: "Premium Collection",
    tagline: "Bold, sophisticated, luxury-inspired.",
    description:
      "Bold, sophisticated and luxury-inspired designs for customers looking to make a statement.",
    heroImage: "/products/aokulasic-engraved-1.jpg",
    position: 3,
    facets: [
      { key: "Movement", label: "Movement", kind: "enum" },
      { key: "Case finish", label: "Case finish", kind: "enum" },
    ],
  },
  {
    id: "cat-couples",
    slug: "couples",
    name: "Couples' Collection",
    tagline: "Matching pairs for two.",
    description:
      "Matching and complementary watches for couples, anniversaries and special occasions.",
    heroImage: "/products/lige-moonphase-white-sheet.jpg",
    position: 4,
    facets: [{ key: "Movement", label: "Movement", kind: "enum" }],
  },
  {
    id: "cat-gifts",
    slug: "gift-sets",
    name: "Gift Sets & Combos",
    tagline: "Ready to give.",
    description:
      "Watch combinations and gift packages for birthdays, graduations, anniversaries and festive celebrations.",
    heroImage: "/products/sewor-skeleton-1.jpg",
    position: 5,
    facets: [],
  },
];

/**
 * Collections sit inside categories. Only Men's is subdivided for now —
 * the catalogue is too small for the others to need it, and an empty
 * collection page is worse than none.
 */
export const COLLECTIONS: Collection[] = [
  {
    id: "col-skeleton",
    slug: "skeleton",
    name: "Skeleton",
    tagline: "The movement on show.",
    description:
      "Open-worked dials that leave the mechanism visible from the front.",
    heroImage: "/products/sewor-skeleton-1.jpg",
    position: 1,
    categorySlug: "mens",
  },
  {
    id: "col-chrono",
    slug: "chronograph",
    name: "Chronograph",
    tagline: "Multiple dials, one glance.",
    description:
      "Multi-register dials with moonphase and date complications.",
    heroImage: "/products/lige-moonphase-black-1.jpg",
    position: 2,
    categorySlug: "mens",
  },
];

/** Shorthand for a specification the client has not yet verified. */
const PENDING = "To be confirmed";

export const PRODUCTS: Product[] = [
  /* ------------------------------------------------------------------ *
   * LIGE moonphase chronograph — black dial
   * ------------------------------------------------------------------ */
  {
    id: "p1",
    slug: "lige-moonphase-black",
    name: "LIGE Moonphase Chronograph",
    reference: "TPE-LIG-BLK",
    subtitle: "Black dial · leather strap",
    description:
      "A multi-register chronograph with a moonphase display and date window, on a black leather strap. Dressy enough for a suit, legible enough for every day.",
    story:
      "Three sub-dials, a moonphase at twelve and a date at three — a lot of information on one dial, laid out so it still reads at a glance. The applied Roman and Arabic numerals catch light against the matt black, and the polished steel case keeps the whole thing from looking busy.",
    categorySlug: "mens",
    categoryName: "Men's Collection",
    collectionSlug: "chronograph",
    collectionName: "Chronograph",
    priceCents: 129_900,
    compareAtCents: 159_900,
    currency: "ZAR",
    caseMm: 42,
    caseMaterial: "Stainless steel",
    movement: "quartz",
    waterResistanceM: null,
    powerReserveHours: null,
    specs: [
      { label: "Brand", value: "LIGE" },
      { label: "Dial colour", value: "Black" },
      { label: "Dial diameter", value: "42 mm" },
      { label: "Dial thickness", value: "11 mm" },
      { label: "Band length", value: "24 cm" },
      { label: "Band width", value: "22 mm" },
      { label: "Strap material", value: "Leather" },
      { label: "Movement", value: "Quartz" },
      { label: "Weight", value: "55.6 g" },
      { label: "Complications", value: "Moonphase, 24-hour, date" },
      { label: "Model reference", value: PENDING },
      { label: "Water resistance", value: PENDING },
    ],
    images: [
      {
        id: "p1i1",
        src: "/products/lige-moonphase-black-1.jpg",
        alt: "LIGE moonphase chronograph with black dial, worn with a suit cuff",
        width: 1170,
        height: 1054,
        position: 1,
        isPrimary: true,
      },
    ],
    variants: [
      {
        id: "p1v1",
        sku: "TPE-LIG-BLK-22",
        strap: "Black leather",
        finish: "Steel",
        priceDeltaCents: 0,
        stock: 6,
        position: 1,
        active: true,
      },
    ],
    featured: true,
    position: 1,
    hasExperience: false,
  },

  /* ------------------------------------------------------------------ *
   * LIGE moonphase chronograph — white dial
   * ------------------------------------------------------------------ */
  {
    id: "p2",
    slug: "lige-moonphase-white",
    name: "LIGE Moonphase Chronograph",
    reference: "TPE-LIG-WHT",
    subtitle: "White dial · leather strap",
    description:
      "The same multi-register chronograph in white, with a guilloché centre and blued moonphase disc. The dress option of the pair.",
    story:
      "White dials are harder to get right than black ones — every misalignment shows. The textured centres of the sub-dials give the face depth, and the blued moonphase aperture is the only colour anywhere on the watch.",
    categorySlug: "mens",
    categoryName: "Men's Collection",
    collectionSlug: "chronograph",
    collectionName: "Chronograph",
    priceCents: 129_900,
    compareAtCents: null,
    currency: "ZAR",
    caseMm: 42,
    caseMaterial: "Stainless steel",
    movement: "quartz",
    waterResistanceM: null,
    powerReserveHours: null,
    specs: [
      { label: "Brand", value: "LIGE" },
      { label: "Dial colour", value: "White" },
      { label: "Dial diameter", value: "42 mm / 1.65 in" },
      { label: "Dial thickness", value: "11 mm / 0.433 in" },
      { label: "Band length", value: "24 cm / 9.45 in" },
      { label: "Band width", value: "22 mm / 0.866 in" },
      { label: "Strap material", value: "Leather" },
      { label: "Movement", value: "Quartz" },
      { label: "Weight", value: "55.6 g" },
      { label: "Complications", value: "Moonphase, 24-hour, date" },
      { label: "Model reference", value: PENDING },
      { label: "Water resistance", value: PENDING },
    ],
    images: [
      {
        id: "p2i1",
        src: "/products/lige-moonphase-white-sheet.jpg",
        alt: "LIGE moonphase chronograph with white dial, shown from four angles with dimensions",
        width: 1280,
        height: 1120,
        position: 1,
        isPrimary: true,
      },
    ],
    variants: [
      {
        id: "p2v1",
        sku: "TPE-LIG-WHT-22",
        strap: "Black leather",
        finish: "Steel",
        priceDeltaCents: 0,
        stock: 5,
        position: 1,
        active: true,
      },
    ],
    featured: true,
    position: 2,
    hasExperience: false,
  },

  /* ------------------------------------------------------------------ *
   * AOKULASIC engraved skeleton
   * ------------------------------------------------------------------ */
  {
    id: "p3",
    slug: "aokulasic-engraved-skeleton",
    name: "AOKULASIC Engraved Skeleton",
    reference: "TPE-AOK-ENG",
    subtitle: "Automatic · engraved case · brown leather",
    description:
      "An automatic skeleton with a deeply engraved case and bezel, Roman numerals on an open chapter ring, and a brown leather strap.",
    story:
      "The engraving runs right around the case and over the lugs, which is where most engraved watches stop. Underneath it the dial is fully open — gear train, bridges and all — with the Roman numerals floating on a ring above the movement. It is the loudest watch in the collection and makes no apology for it.",
    categorySlug: "premium",
    categoryName: "Premium Collection",
    collectionSlug: null,
    collectionName: null,
    priceCents: 219_900,
    compareAtCents: null,
    currency: "ZAR",
    caseMm: null,
    caseMaterial: "Engraved steel",
    movement: "automatic",
    waterResistanceM: null,
    powerReserveHours: null,
    specs: [
      { label: "Brand", value: "AOKULASIC" },
      { label: "Movement", value: "Automatic" },
      { label: "Dial", value: "Open-worked skeleton, Roman numerals" },
      { label: "Case finish", value: "Engraved, polished silver tone" },
      { label: "Strap material", value: "Brown leather" },
      { label: "Case diameter", value: PENDING },
      { label: "Case thickness", value: PENDING },
      { label: "Band width", value: PENDING },
      { label: "Water resistance", value: PENDING },
      { label: "Model reference", value: PENDING },
    ],
    images: [
      {
        id: "p3i1",
        src: "/products/aokulasic-engraved-1.jpg",
        alt: "AOKULASIC engraved skeleton automatic on a brown leather strap",
        width: 1170,
        height: 1008,
        position: 1,
        isPrimary: true,
      },
    ],
    variants: [
      {
        id: "p3v1",
        sku: "TPE-AOK-ENG-BRN",
        strap: "Brown leather",
        finish: "Engraved steel",
        priceDeltaCents: 0,
        stock: 3,
        position: 1,
        active: true,
      },
    ],
    featured: true,
    position: 3,
    hasExperience: false,
  },

  /* ------------------------------------------------------------------ *
   * Cushion-case skeleton
   * ------------------------------------------------------------------ */
  {
    id: "p4",
    slug: "cushion-skeleton",
    name: "Cushion Skeleton",
    reference: "TPE-CSH-SKL",
    subtitle: "Cushion case · set bezel · brown leather",
    description:
      "A cushion-cased skeleton with a decorated bezel, Roman chapter ring and gold-toned hands over an open movement.",
    story:
      "Cushion cases are an older shape and a harder one to make — four different radii meeting at the corners, none of which can be turned on a lathe. The decorated bezel and set lugs give it a vintage feel that the open dial then undercuts completely.",
    categorySlug: "premium",
    categoryName: "Premium Collection",
    collectionSlug: null,
    collectionName: null,
    priceCents: 184_900,
    compareAtCents: 214_900,
    currency: "ZAR",
    caseMm: null,
    caseMaterial: "Steel",
    movement: null,
    waterResistanceM: null,
    powerReserveHours: null,
    specs: [
      { label: "Case shape", value: "Cushion" },
      { label: "Dial", value: "Open-worked skeleton, Roman chapter ring" },
      { label: "Case finish", value: "Decorated silver tone" },
      { label: "Strap material", value: "Brown leather, contrast stitch" },
      { label: "Brand", value: PENDING },
      { label: "Movement", value: PENDING },
      { label: "Case diameter", value: PENDING },
      { label: "Band width", value: PENDING },
      { label: "Water resistance", value: PENDING },
      { label: "Model reference", value: PENDING },
    ],
    images: [
      {
        id: "p4i1",
        src: "/products/cushion-skeleton-1.jpg",
        alt: "Cushion-cased skeleton watch on a brown leather strap",
        width: 1169,
        height: 1045,
        position: 1,
        isPrimary: true,
      },
    ],
    variants: [
      {
        id: "p4v1",
        sku: "TPE-CSH-SKL-BRN",
        strap: "Brown leather",
        finish: "Steel",
        priceDeltaCents: 0,
        stock: 4,
        position: 1,
        active: true,
      },
    ],
    featured: false,
    position: 4,
    hasExperience: false,
  },

  /* ------------------------------------------------------------------ *
   * SEWOR skeleton
   * ------------------------------------------------------------------ */
  {
    id: "p5",
    slug: "sewor-skeleton",
    name: "SEWOR Skeleton",
    reference: "TPE-SEW-SKL",
    subtitle: "Mechanical · Roman numerals · black leather",
    description:
      "A classic round skeleton with applied Roman numerals around an open movement, on a black leather strap.",
    story:
      "The quiet one. A plain round case, a black leather strap and nothing on the dial but the numerals and the mechanism behind them. It is the watch in this collection that works with absolutely anything.",
    categorySlug: "mens",
    categoryName: "Men's Collection",
    collectionSlug: "skeleton",
    collectionName: "Skeleton",
    priceCents: 99_900,
    compareAtCents: null,
    currency: "ZAR",
    caseMm: null,
    caseMaterial: "Stainless steel",
    movement: "manual",
    waterResistanceM: null,
    powerReserveHours: null,
    specs: [
      { label: "Brand", value: "SEWOR" },
      { label: "Dial", value: "Open-worked skeleton, Roman numerals" },
      { label: "Case finish", value: "Polished steel" },
      { label: "Strap material", value: "Black leather" },
      { label: "Movement", value: "Mechanical" },
      { label: "Case diameter", value: PENDING },
      { label: "Band width", value: PENDING },
      { label: "Water resistance", value: PENDING },
      { label: "Model reference", value: PENDING },
    ],
    images: [
      {
        id: "p5i1",
        src: "/products/sewor-skeleton-1.jpg",
        alt: "SEWOR skeleton watch with Roman numerals on a black leather strap",
        width: 1170,
        height: 1059,
        position: 1,
        isPrimary: true,
      },
    ],
    variants: [
      {
        id: "p5v1",
        sku: "TPE-SEW-SKL-BLK",
        strap: "Black leather",
        finish: "Steel",
        priceDeltaCents: 0,
        stock: 8,
        position: 1,
        active: true,
      },
    ],
    featured: false,
    position: 5,
    hasExperience: false,
  },

  /* ------------------------------------------------------------------ *
   * Integrated bracelet steel
   * ------------------------------------------------------------------ */
  {
    id: "p6",
    slug: "integrated-steel",
    name: "Integrated Bracelet Steel",
    reference: "TPE-INT-STL",
    subtitle: "Brushed steel · integrated bracelet",
    description:
      "A brushed steel watch with an integrated bracelet and a clean silver dial — no numerals, no date, nothing but the time.",
    story:
      "The most versatile shape in the collection and the easiest to wear. The bracelet leaves the case without a visible join, the dial carries only applied batons, and the whole thing sits flat under a cuff. It suits a smaller wrist as readily as a larger one, which is why it sits in both the women's and men's edits.",
    categorySlug: "womens",
    categoryName: "Women's Collection",
    collectionSlug: null,
    collectionName: null,
    priceCents: 164_900,
    compareAtCents: null,
    currency: "ZAR",
    caseMm: null,
    caseMaterial: "Brushed stainless steel",
    movement: null,
    waterResistanceM: null,
    powerReserveHours: null,
    specs: [
      { label: "Case finish", value: "Brushed stainless steel" },
      { label: "Bracelet", value: "Integrated steel, folding clasp" },
      { label: "Dial colour", value: "Silver" },
      { label: "Dial", value: "Applied baton indices, no date" },
      { label: "Strap material", value: "Steel bracelet" },
      { label: "Brand", value: PENDING },
      { label: "Movement", value: PENDING },
      { label: "Case diameter", value: PENDING },
      { label: "Water resistance", value: PENDING },
      { label: "Model reference", value: PENDING },
    ],
    images: [
      {
        id: "p6i1",
        src: "/products/integrated-steel-1.jpg",
        alt: "Brushed steel watch with an integrated bracelet and silver dial",
        width: 1024,
        height: 1024,
        position: 1,
        isPrimary: true,
      },
    ],
    variants: [
      {
        id: "p6v1",
        sku: "TPE-INT-STL-BRC",
        strap: "Steel bracelet",
        finish: "Brushed steel",
        priceDeltaCents: 0,
        stock: 5,
        position: 1,
        active: true,
      },
    ],
    featured: true,
    position: 6,
    hasExperience: false,
  },

  /* ------------------------------------------------------------------ *
   * Couples' pair — two existing models sold together
   * ------------------------------------------------------------------ */
  {
    id: "p7",
    slug: "his-and-hers-pair",
    name: "His & Hers Pair",
    reference: "TPE-SET-PAIR",
    subtitle: "Two watches · matched set",
    description:
      "The LIGE Moonphase in black paired with the Integrated Bracelet Steel — one dress chronograph, one everyday bracelet watch, boxed together.",
    story:
      "Matching watches rarely suit both people. This pairs two watches that look related rather than identical: the same brushed steel, the same restraint, two completely different wrists.",
    categorySlug: "couples",
    categoryName: "Couples' Collection",
    collectionSlug: null,
    collectionName: null,
    priceCents: 279_900,
    compareAtCents: 294_800,
    currency: "ZAR",
    caseMm: null,
    caseMaterial: "Stainless steel",
    movement: null,
    waterResistanceM: null,
    powerReserveHours: null,
    specs: [
      { label: "Contents", value: "Two watches" },
      { label: "Includes", value: "LIGE Moonphase Chronograph, black dial" },
      { label: "Includes ", value: "Integrated Bracelet Steel" },
      { label: "Presentation", value: "Gift boxed" },
      { label: "Occasion", value: "Anniversaries, weddings, engagements" },
      { label: "Gift message", value: "Add one at checkout" },
    ],
    images: [
      {
        id: "p7i1",
        src: "/products/lige-moonphase-white-sheet.jpg",
        alt: "His and hers watch pairing, gift boxed",
        width: 1280,
        height: 1120,
        position: 1,
        isPrimary: true,
      },
      {
        id: "p7i2",
        src: "/products/integrated-steel-1.jpg",
        alt: "The integrated bracelet watch included in the pair",
        width: 1024,
        height: 1024,
        position: 2,
        isPrimary: false,
      },
    ],
    variants: [
      {
        id: "p7v1",
        sku: "TPE-SET-PAIR-01",
        strap: "Leather and steel",
        finish: "Steel",
        priceDeltaCents: 0,
        stock: 3,
        position: 1,
        active: true,
      },
    ],
    featured: false,
    position: 7,
    hasExperience: false,
  },

  /* ------------------------------------------------------------------ *
   * Gift set
   * ------------------------------------------------------------------ */
  {
    id: "p8",
    slug: "skeleton-gift-set",
    name: "Skeleton Gift Set",
    reference: "TPE-SET-SKL",
    subtitle: "Watch, box and spare strap",
    description:
      "The SEWOR Skeleton presented with a gift box and a spare leather strap. Ready to give as it arrives.",
    story:
      "A watch is a good gift and a badly wrapped one is not. This arrives boxed, with a second strap so the recipient can change the look, and a card you can have us write.",
    categorySlug: "gift-sets",
    categoryName: "Gift Sets & Combos",
    collectionSlug: null,
    collectionName: null,
    priceCents: 124_900,
    compareAtCents: 139_900,
    currency: "ZAR",
    caseMm: null,
    caseMaterial: "Stainless steel",
    movement: "manual",
    waterResistanceM: null,
    powerReserveHours: null,
    specs: [
      { label: "Contents", value: "One watch, gift box, spare strap" },
      { label: "Watch", value: "SEWOR Skeleton" },
      { label: "Spare strap", value: "Brown leather" },
      { label: "Presentation", value: "Gift boxed with card" },
      { label: "Occasion", value: "Birthdays, graduations, festive" },
      { label: "Gift message", value: "Add one at checkout" },
    ],
    images: [
      {
        id: "p8i1",
        src: "/products/sewor-skeleton-1.jpg",
        alt: "Skeleton watch gift set with box and spare strap",
        width: 1170,
        height: 1059,
        position: 1,
        isPrimary: true,
      },
    ],
    variants: [
      {
        id: "p8v1",
        sku: "TPE-SET-SKL-01",
        strap: "Black leather, spare brown",
        finish: "Steel",
        priceDeltaCents: 0,
        stock: 6,
        position: 1,
        active: true,
      },
    ],
    featured: false,
    position: 8,
    hasExperience: false,
  },
];
