import { CATEGORIES, COLLECTIONS, PRODUCTS } from "./dummy";
import type {
  CatalogueFilters,
  Category,
  Collection,
  Facet,
  Product,
  ProductSummary,
  ResolvedCartLine,
  CartLine,
} from "./types";

/**
 * The data layer.
 *
 * Every function here is async and returns exactly what the Supabase version
 * returns. Nothing above this file knows whether the data came from an array
 * in memory or a Postgres query, which is the whole point: when the backend
 * is ready you set NEXT_PUBLIC_DATA_SOURCE=supabase and no component changes.
 *
 * The matching Supabase implementations live in ./supabase-queries.ts with
 * the SQL each one issues written above it.
 */

function toSummary(p: Product): ProductSummary {
  const primary =
    p.images.find((i) => i.isPrimary) ?? p.images[0] ?? null;
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    reference: p.reference,
    subtitle: p.subtitle,
    priceCents: p.priceCents,
    compareAtCents: p.compareAtCents,
    currency: p.currency,
    caseMm: p.caseMm,
    movement: p.movement,
    categorySlug: p.categorySlug,
    categoryName: p.categoryName,
    collectionSlug: p.collectionSlug,
    collectionName: p.collectionName,
    primaryImage: primary?.src ?? null,
    primaryImageAlt: primary?.alt ?? p.name,
    totalStock: p.variants
      .filter((v) => v.active)
      .reduce((sum, v) => sum + v.stock, 0),
    featured: p.featured,
    hasExperience: p.hasExperience,
  };
}

/* ------------------------------------------------------------------ *
 * Categories
 * ------------------------------------------------------------------ */

/**
 * Fill a facet's options from the products actually in that category.
 *
 * A hard-coded option list goes stale the moment a product is edited, and
 * an filter that returns nothing is worse than no filter.
 */
function hydrateFacet(facet: Facet, categorySlug: string): Facet {
  const inCategory = PRODUCTS.filter((p) => p.categorySlug === categorySlug);

  if (facet.kind === "range") {
    const values = inCategory
      .map((p) =>
        facet.key === "caseMm"
          ? p.caseMm
          : Number(
              p.specs.find((sp) => sp.label === facet.label)?.value.replace(/[^\d.]/g, ""),
            ),
      )
      .filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
    return values.length
      ? { ...facet, min: Math.min(...values), max: Math.max(...values) }
      : facet;
  }

  const seen = new Set<string>();
  for (const p of inCategory) {
    if (facet.key === "movement") {
      if (p.movement) seen.add(p.movement);
      continue;
    }
    const hit = p.specs.find((sp) => sp.label === facet.key);
    if (hit) seen.add(hit.value);
  }
  return seen.size ? { ...facet, options: [...seen].sort() } : facet;
}

export async function getCategories(): Promise<Category[]> {
  return [...CATEGORIES]
    .sort((a, b) => a.position - b.position)
    .map((c) => ({
      ...c,
      facets: c.facets
        .map((f) => hydrateFacet(f, c.slug))
        .filter((f) => f.kind === "range" || (f.options?.length ?? 0) > 1),
    }));
}

export async function getCategory(slug: string): Promise<Category | null> {
  const all = await getCategories();
  return all.find((c) => c.slug === slug) ?? null;
}

/* ------------------------------------------------------------------ *
 * Collections
 * ------------------------------------------------------------------ */

export async function getCollections(
  categorySlug?: string,
): Promise<Collection[]> {
  return [...COLLECTIONS]
    .filter((c) => !categorySlug || c.categorySlug === categorySlug)
    .sort((a, b) => a.position - b.position);
}

export async function getCollection(
  slug: string,
): Promise<Collection | null> {
  return COLLECTIONS.find((c) => c.slug === slug) ?? null;
}

/* ------------------------------------------------------------------ *
 * Catalogue
 * ------------------------------------------------------------------ */

export async function getProducts(
  filters: CatalogueFilters = {},
): Promise<ProductSummary[]> {
  let rows = PRODUCTS.map(toSummary);

  if (filters.category) {
    rows = rows.filter((p) => p.categorySlug === filters.category);
  }
  if (filters.collection) {
    rows = rows.filter((p) => p.collectionSlug === filters.collection);
  }
  if (filters.facets) {
    for (const [key, value] of Object.entries(filters.facets)) {
      if (!value) continue;
      rows = rows.filter((row) => {
        if (key === "movement") return row.movement === value;
        const full = PRODUCTS.find((p) => p.id === row.id);
        return full?.specs.some(
          (sp) => sp.label === key && sp.value === value,
        );
      });
    }
  }
  if (filters.movement) {
    rows = rows.filter((p) => p.movement === filters.movement);
  }
  if (filters.minCents !== undefined) {
    rows = rows.filter((p) => p.priceCents >= filters.minCents!);
  }
  if (filters.maxCents !== undefined) {
    rows = rows.filter((p) => p.priceCents <= filters.maxCents!);
  }
  if (filters.inStockOnly) {
    rows = rows.filter((p) => p.totalStock > 0);
  }

  switch (filters.sort) {
    case "price-asc":
      rows.sort((a, b) => a.priceCents - b.priceCents);
      break;
    case "price-desc":
      rows.sort((a, b) => b.priceCents - a.priceCents);
      break;
    case "name":
      rows.sort((a, b) => a.name.localeCompare(b.name));
      break;
    default: {
      const order = new Map(PRODUCTS.map((p, i) => [p.id, i]));
      rows.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0),
      );
    }
  }

  return rows;
}

export async function getFeaturedProducts(
  limit = 4,
): Promise<ProductSummary[]> {
  return PRODUCTS.filter((p) => p.featured).slice(0, limit).map(toSummary);
}

export async function getProduct(slug: string): Promise<Product | null> {
  return PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export async function getProductSlugs(): Promise<string[]> {
  return PRODUCTS.map((p) => p.slug);
}

/**
 * Other watches to show at the foot of a product page: same collection
 * first, then whatever else fills the row.
 */
export async function getRelatedProducts(
  slug: string,
  limit = 3,
): Promise<ProductSummary[]> {
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) return [];

  const sameCollection = PRODUCTS.filter(
    (p) => p.slug !== slug && p.collectionSlug === product.collectionSlug,
  );
  const rest = PRODUCTS.filter(
    (p) => p.slug !== slug && p.collectionSlug !== product.collectionSlug,
  );

  return [...sameCollection, ...rest].slice(0, limit).map(toSummary);
}

/**
 * The price band for the filter UI, so the bounds follow the catalogue
 * instead of being hard-coded and going stale.
 */
export async function getPriceRange(): Promise<{
  minCents: number;
  maxCents: number;
}> {
  const prices = PRODUCTS.map((p) => p.priceCents);
  return { minCents: Math.min(...prices), maxCents: Math.max(...prices) };
}

/* ------------------------------------------------------------------ *
 * Cart resolution
 *
 * The browser stores variant ids and quantities and nothing else. Prices,
 * names and stock are always looked up here, so a cart that has sat in
 * localStorage for a month cannot carry a stale price into checkout.
 * ------------------------------------------------------------------ */

export async function resolveCart(
  lines: CartLine[],
): Promise<ResolvedCartLine[]> {
  const resolved: ResolvedCartLine[] = [];

  for (const line of lines) {
    const product = PRODUCTS.find((p) =>
      p.variants.some((v) => v.id === line.variantId),
    );
    if (!product) continue;

    const variant = product.variants.find((v) => v.id === line.variantId);
    if (!variant || !variant.active) continue;

    const unitPriceCents = product.priceCents + variant.priceDeltaCents;
    const quantity = Math.min(Math.max(1, line.quantity), variant.stock);
    if (quantity < 1) continue;

    resolved.push({
      variantId: variant.id,
      product: toSummary(product),
      variantLabel:
        [variant.finish, variant.strap].filter(Boolean).join(" · ") || null,
      unitPriceCents,
      quantity,
      lineTotalCents: unitPriceCents * quantity,
      maxQuantity: variant.stock,
    });
  }

  return resolved;
}

/* ------------------------------------------------------------------ *
 * Writes — no-ops until the backend is live.
 * ------------------------------------------------------------------ */

export async function submitEnquiry(input: {
  name: string;
  email: string;
  phone?: string;
  productId?: string;
  message: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (process.env.NODE_ENV !== "production") {
    console.info("[dummy] enquiry", input);
  }
  return { ok: true };
}

export async function subscribe(
  email: string,
): Promise<{ ok: boolean; error?: string }> {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { ok: false, error: "That does not look like an email address." };
  }
  if (process.env.NODE_ENV !== "production") {
    console.info("[dummy] subscribe", email);
  }
  return { ok: true };
}
