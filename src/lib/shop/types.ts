/**
 * Shop domain types.
 *
 * These mirror the Supabase schema in supabase/migrations one-for-one, so the
 * dummy adapter and the real adapter return the identical shape and swapping
 * between them changes nothing above the data layer.
 *
 * Money is always integer cents in ZAR. There is no floating-point rand
 * anywhere in this codebase, and adding one is how you end up with an order
 * that totals R 4 499,999999997.
 */

export type ProductStatus = "draft" | "published" | "archived";
export type MovementType = "automatic" | "manual" | "quartz" | "solar";

export type OrderStatus =
  | "pending"
  | "paid"
  | "fulfilling"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

/** A facet is one filter control, defined per category rather than in code. */
export interface Facet {
  key: string;
  label: string;
  kind: "enum" | "range" | "bool";
  unit?: string;
  /** Present for enum facets: the distinct values in this category. */
  options?: string[];
  /** Present for range facets. */
  min?: number;
  max?: number;
}

/**
 * The top level of the catalogue: Watches, Equipment, Instruments.
 *
 * Categories drive navigation and URLs. Collections sit inside them —
 * "Skeleton" is a kind of watch, not a peer of "Equipment", and conflating
 * the two is what makes a single-category shop painful to widen later.
 */
export interface Category {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  heroImage: string | null;
  position: number;
  facets: Facet[];
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  heroImage: string | null;
  position: number;
  categorySlug: string;
}

export interface ProductImage {
  id: string;
  /** Public URL under /products in dummy mode, Storage path in Supabase mode. */
  src: string;
  alt: string;
  width: number;
  height: number;
  position: number;
  isPrimary: boolean;
}

export interface ProductVariant {
  id: string;
  sku: string;
  strap: string | null;
  finish: string | null;
  priceDeltaCents: number;
  stock: number;
  position: number;
  active: boolean;
}

/** A single row in the specification table on a product page. */
export interface SpecEntry {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  reference: string;
  subtitle: string | null;
  description: string | null;
  story: string | null;

  categorySlug: string;
  categoryName: string;
  collectionSlug: string | null;
  collectionName: string | null;

  priceCents: number;
  compareAtCents: number | null;
  currency: string;

  caseMm: number | null;
  caseMaterial: string | null;
  movement: MovementType | null;
  waterResistanceM: number | null;
  powerReserveHours: number | null;

  specs: SpecEntry[];

  images: ProductImage[];
  variants: ProductVariant[];

  featured: boolean;
  position: number;

  /** True when the model has a live 3D configurator on the homepage. */
  hasExperience: boolean;
}

/** The trimmed shape the grid needs — mirrors the catalogue_products view. */
export interface ProductSummary {
  id: string;
  slug: string;
  name: string;
  reference: string;
  subtitle: string | null;
  priceCents: number;
  compareAtCents: number | null;
  currency: string;
  caseMm: number | null;
  movement: MovementType | null;
  categorySlug: string;
  categoryName: string;
  collectionSlug: string | null;
  collectionName: string | null;
  primaryImage: string | null;
  primaryImageAlt: string;
  totalStock: number;
  featured: boolean;
  hasExperience: boolean;
}

export interface CartLine {
  variantId: string;
  productSlug: string;
  quantity: number;
}

/** A cart line joined against the catalogue, ready to render. */
export interface ResolvedCartLine {
  variantId: string;
  product: ProductSummary;
  variantLabel: string | null;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  maxQuantity: number;
}

export interface CartTotals {
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  vatCents: number;
  itemCount: number;
}

export interface CatalogueFilters {
  category?: string;
  collection?: string;
  movement?: MovementType;
  /** Facet key to selected value, for the data-driven filters. */
  facets?: Record<string, string>;
  /** Inclusive bounds in cents. */
  minCents?: number;
  maxCents?: number;
  inStockOnly?: boolean;
  sort?: "featured" | "price-asc" | "price-desc" | "name";
}
