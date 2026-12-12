import { mediaUrl, supabaseBrowser } from "./supabase";
import type {
  CartLine,
  CatalogueFilters,
  Category,
  Collection,
  Facet,
  MovementType,
  Product,
  ProductSummary,
  ResolvedCartLine,
  SpecEntry,
} from "./types";

/**
 * The Supabase implementations.
 *
 * These are written and ready; nothing imports them until
 * NEXT_PUBLIC_DATA_SOURCE=supabase, at which point ./index.ts picks them over
 * the dummy ones. Each function carries the SQL it issues so you can run the
 * same thing in the SQL editor when something looks wrong.
 *
 * To go live:
 *   1. supabase db push          (runs supabase/migrations)
 *   2. psql < supabase/seed.sql  (or paste it into the SQL editor)
 *   3. upload public/products/* to the product-media bucket
 *   4. set the three env vars in .env.local
 *   5. NEXT_PUBLIC_DATA_SOURCE=supabase
 */

/* ------------------------------------------------------------------ *
 * Row shapes as Postgres returns them.
 * ------------------------------------------------------------------ */

interface CatalogueRow {
  id: string;
  slug: string;
  name: string;
  reference: string;
  subtitle: string | null;
  price_cents: number;
  compare_at_cents: number | null;
  currency: string;
  case_mm: number | null;
  movement: MovementType | null;
  category_slug: string;
  category_name: string;
  collection_slug: string | null;
  collection_name: string | null;
  primary_image: string | null;
  total_stock: number;
  featured: boolean;
  position: number;
  specs: Record<string, unknown> | null;
}

interface ImageRow {
  id: string;
  storage_path: string;
  alt: string;
  width: number | null;
  height: number | null;
  position: number;
  is_primary: boolean;
}

interface VariantRow {
  id: string;
  sku: string;
  strap: string | null;
  finish: string | null;
  price_delta_cents: number;
  stock: number;
  position: number;
  active: boolean;
}

interface ProductRow extends CatalogueRow {
  description: string | null;
  story: string | null;
  case_material: string | null;
  water_resistance_m: number | null;
  power_reserve_hours: number | null;
  product_images: ImageRow[];
  product_variants: VariantRow[];
  collections: { slug: string; name: string } | null;
  categories: { slug: string; name: string } | null;
}

interface FacetRow {
  key: string;
  label: string;
  kind: "enum" | "range" | "bool";
  unit: string | null;
  position: number;
}

/* ------------------------------------------------------------------ *
 * Mappers
 * ------------------------------------------------------------------ */

/**
 * specs is stored as a jsonb object so it can hold any key set. Postgres does
 * not promise key order on jsonb, so we sort by the `order` field each entry
 * carries. Without that the specification table reshuffles between requests.
 */
function toSpecEntries(specs: Record<string, unknown> | null): SpecEntry[] {
  if (!specs) return [];
  const entries = Object.entries(specs).map(([label, raw]) => {
    if (raw !== null && typeof raw === "object" && "value" in raw) {
      const o = raw as { value: unknown; order?: number };
      return { label, value: String(o.value), order: o.order ?? 999 };
    }
    return { label, value: String(raw), order: 999 };
  });
  entries.sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
  return entries.map(({ label, value }) => ({ label, value }));
}

function toSummary(row: CatalogueRow): ProductSummary {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    reference: row.reference,
    subtitle: row.subtitle,
    priceCents: row.price_cents,
    compareAtCents: row.compare_at_cents,
    currency: row.currency,
    caseMm: row.case_mm,
    movement: row.movement,
    categorySlug: row.category_slug,
    categoryName: row.category_name,
    collectionSlug: row.collection_slug,
    collectionName: row.collection_name,
    primaryImage: mediaUrl(row.primary_image),
    primaryImageAlt: row.name,
    totalStock: row.total_stock ?? 0,
    featured: row.featured,
    hasExperience: Boolean(
      row.specs && (row.specs as Record<string, unknown>).has_experience,
    ),
  };
}

/* ------------------------------------------------------------------ *
 * Categories
 * ------------------------------------------------------------------ */

/**
 * select c.*, f.* from categories c
 *   left join category_facets f on f.category_id = c.id
 *  where c.published order by c.position, f.position;
 *
 * Enum facet options are not stored — they are derived from the products
 * in the category by distinct_facet_values(), so a filter can never offer
 * a value that matches nothing.
 */
export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabaseBrowser()
    .from("categories")
    .select(
      `id, slug, name, tagline, description, hero_image, position,
       category_facets ( key, label, kind, unit, position )`,
    )
    .eq("published", true)
    .order("position", { ascending: true });

  if (error) throw error;

  const rows = (data ?? []) as unknown as {
    id: string;
    slug: string;
    name: string;
    tagline: string | null;
    description: string | null;
    hero_image: string | null;
    position: number;
    category_facets: FacetRow[];
  }[];

  return Promise.all(
    rows.map(async (c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      tagline: c.tagline,
      description: c.description,
      heroImage: mediaUrl(c.hero_image),
      position: c.position,
      facets: await hydrateFacets(c.slug, c.category_facets ?? []),
    })),
  );
}

async function hydrateFacets(
  categorySlug: string,
  rows: FacetRow[],
): Promise<Facet[]> {
  if (rows.length === 0) return [];

  const { data } = await supabaseBrowser().rpc("distinct_facet_values", {
    p_category_slug: categorySlug,
  });

  const byKey = new Map<string, string[]>(
    ((data ?? []) as { key: string; values: string[] }[]).map((r) => [
      r.key,
      r.values,
    ]),
  );

  return rows
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((f) => ({
      key: f.key,
      label: f.label,
      kind: f.kind,
      unit: f.unit ?? undefined,
      options: byKey.get(f.key),
    }))
    .filter((f) => f.kind === "range" || (f.options?.length ?? 0) > 1);
}

export async function getCategory(slug: string): Promise<Category | null> {
  const all = await getCategories();
  return all.find((c) => c.slug === slug) ?? null;
}

/* ------------------------------------------------------------------ *
 * Collections
 * ------------------------------------------------------------------ */

/**
 * select * from collections where published order by position;
 */
export async function getCollections(
  categorySlug?: string,
): Promise<Collection[]> {
  let q = supabaseBrowser()
    .from("collections")
    .select(
      "id, slug, name, tagline, description, hero_image, position, categories!inner ( slug )",
    )
    .eq("published", true);

  if (categorySlug) q = q.eq("categories.slug", categorySlug);

  const { data, error } = await q.order("position", { ascending: true });
  if (error) throw error;

  return ((data ?? []) as unknown as (Omit<Collection, "categorySlug"> & {
    hero_image: string | null;
    categories: { slug: string };
  })[]).map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    tagline: c.tagline,
    description: c.description,
    heroImage: mediaUrl(c.hero_image),
    position: c.position,
    categorySlug: c.categories.slug,
  }));
}

export async function getCollection(
  slug: string,
): Promise<Collection | null> {
  const { data, error } = await supabaseBrowser()
    .from("collections")
    .select(
      "id, slug, name, tagline, description, hero_image, position, categories ( slug )",
    )
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row = data as unknown as {
    id: string;
    slug: string;
    name: string;
    tagline: string | null;
    description: string | null;
    hero_image: string | null;
    position: number;
    categories: { slug: string } | null;
  };

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    heroImage: mediaUrl(row.hero_image),
    position: row.position,
    categorySlug: row.categories?.slug ?? "",
  };
}

/* ------------------------------------------------------------------ *
 * Catalogue
 * ------------------------------------------------------------------ */

/**
 * select * from catalogue_products
 *  where collection_slug = $1 and movement = $2
 *    and price_cents between $3 and $4
 *  order by featured desc, position;
 *
 * catalogue_products is the view in 0003_functions.sql — it already joins the
 * primary image and sums stock, so the grid is one round trip rather than
 * N+1 across products, images and variants.
 */
export async function getProducts(
  filters: CatalogueFilters = {},
): Promise<ProductSummary[]> {
  let q = supabaseBrowser().from("catalogue_products").select("*");

  if (filters.category) q = q.eq("category_slug", filters.category);
  if (filters.collection) q = q.eq("collection_slug", filters.collection);
  if (filters.facets) {
    for (const [key, value] of Object.entries(filters.facets)) {
      if (!value) continue;
      // movement is a promoted column; everything else lives in specs jsonb,
      // which the GIN index in 0001_schema.sql covers.
      if (key === "movement") q = q.eq("movement", value);
      else q = q.contains("specs", { [key]: { value } });
    }
  }
  if (filters.movement) q = q.eq("movement", filters.movement);
  if (filters.minCents !== undefined) q = q.gte("price_cents", filters.minCents);
  if (filters.maxCents !== undefined) q = q.lte("price_cents", filters.maxCents);
  if (filters.inStockOnly) q = q.gt("total_stock", 0);

  switch (filters.sort) {
    case "price-asc":
      q = q.order("price_cents", { ascending: true });
      break;
    case "price-desc":
      q = q.order("price_cents", { ascending: false });
      break;
    case "name":
      q = q.order("name", { ascending: true });
      break;
    default:
      q = q
        .order("featured", { ascending: false })
        .order("position", { ascending: true });
  }

  const { data, error } = await q;
  if (error) throw error;
  return (data as CatalogueRow[]).map(toSummary);
}

export async function getFeaturedProducts(
  limit = 4,
): Promise<ProductSummary[]> {
  const { data, error } = await supabaseBrowser()
    .from("catalogue_products")
    .select("*")
    .eq("featured", true)
    .order("position", { ascending: true })
    .limit(limit);

  if (error) throw error;
  return (data as CatalogueRow[]).map(toSummary);
}

/**
 * One product with its images and variants, as a nested select rather than
 * three queries.
 */
export async function getProduct(slug: string): Promise<Product | null> {
  const { data, error } = await supabaseBrowser()
    .from("products")
    .select(
      `
      id, slug, name, reference, subtitle, description, story,
      price_cents, compare_at_cents, currency,
      case_mm, case_material, movement, water_resistance_m,
      power_reserve_hours, specs, featured, position,
      collections ( slug, name ),
      categories ( slug, name ),
      product_images ( id, storage_path, alt, width, height, position, is_primary ),
      product_variants ( id, sku, strap, finish, price_delta_cents, stock, position, active )
    `,
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row = data as unknown as ProductRow;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    reference: row.reference,
    subtitle: row.subtitle,
    description: row.description,
    story: row.story,
    categorySlug: row.categories?.slug ?? "",
    categoryName: row.categories?.name ?? "",
    collectionSlug: row.collections?.slug ?? null,
    collectionName: row.collections?.name ?? null,
    priceCents: row.price_cents,
    compareAtCents: row.compare_at_cents,
    currency: row.currency,
    caseMm: row.case_mm,
    caseMaterial: row.case_material,
    movement: row.movement,
    waterResistanceM: row.water_resistance_m,
    powerReserveHours: row.power_reserve_hours,
    specs: toSpecEntries(row.specs),
    images: (row.product_images ?? [])
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((i) => ({
        id: i.id,
        src: mediaUrl(i.storage_path) ?? "",
        alt: i.alt || row.name,
        width: i.width ?? 1200,
        height: i.height ?? 1200,
        position: i.position,
        isPrimary: i.is_primary,
      })),
    variants: (row.product_variants ?? [])
      .filter((v) => v.active)
      .sort((a, b) => a.position - b.position)
      .map((v) => ({
        id: v.id,
        sku: v.sku,
        strap: v.strap,
        finish: v.finish,
        priceDeltaCents: v.price_delta_cents,
        stock: v.stock,
        position: v.position,
        active: v.active,
      })),
    featured: row.featured,
    position: row.position,
    hasExperience: Boolean(
      row.specs && (row.specs as Record<string, unknown>).has_experience,
    ),
  };
}

/** For generateStaticParams. */
export async function getProductSlugs(): Promise<string[]> {
  const { data, error } = await supabaseBrowser()
    .from("products")
    .select("slug")
    .eq("status", "published");

  if (error) throw error;
  return (data ?? []).map((r) => r.slug);
}

export async function getRelatedProducts(
  slug: string,
  limit = 3,
): Promise<ProductSummary[]> {
  const { data: current } = await supabaseBrowser()
    .from("catalogue_products")
    .select("collection_slug")
    .eq("slug", slug)
    .maybeSingle();

  const { data, error } = await supabaseBrowser()
    .from("catalogue_products")
    .select("*")
    .neq("slug", slug)
    .eq("collection_slug", current?.collection_slug ?? "")
    .limit(limit);

  if (error) throw error;

  const rows = (data as CatalogueRow[]) ?? [];
  if (rows.length >= limit) return rows.map(toSummary);

  // Top up from outside the collection so the row is never half empty.
  const { data: filler } = await supabaseBrowser()
    .from("catalogue_products")
    .select("*")
    .neq("slug", slug)
    .neq("collection_slug", current?.collection_slug ?? "")
    .limit(limit - rows.length);

  return [...rows, ...((filler as CatalogueRow[]) ?? [])].map(toSummary);
}

export async function getPriceRange(): Promise<{
  minCents: number;
  maxCents: number;
}> {
  const [{ data: lo }, { data: hi }] = await Promise.all([
    supabaseBrowser()
      .from("catalogue_products")
      .select("price_cents")
      .order("price_cents", { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabaseBrowser()
      .from("catalogue_products")
      .select("price_cents")
      .order("price_cents", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return {
    minCents: lo?.price_cents ?? 0,
    maxCents: hi?.price_cents ?? 0,
  };
}

/* ------------------------------------------------------------------ *
 * Cart
 *
 * Prices are read back from the database every time. The browser stores
 * variant ids and quantities and is never trusted for anything else.
 * ------------------------------------------------------------------ */

export async function resolveCart(
  lines: CartLine[],
): Promise<ResolvedCartLine[]> {
  if (lines.length === 0) return [];

  const { data, error } = await supabaseBrowser()
    .from("product_variants")
    .select(
      `
      id, sku, strap, finish, price_delta_cents, stock, active,
      products!inner (
        id, slug, name, reference, subtitle, price_cents, compare_at_cents,
        currency, case_mm, movement, featured, status,
        collections ( slug, name ),
        categories ( slug, name ),
        product_images ( storage_path, alt, is_primary, position )
      )
    `,
    )
    .in(
      "id",
      lines.map((l) => l.variantId),
    )
    .eq("active", true)
    .eq("products.status", "published");

  if (error) throw error;

  const byId = new Map(
    (data ?? []).map((v) => [v.id, v as unknown as VariantRow & {
      products: ProductRow;
    }]),
  );

  const resolved: ResolvedCartLine[] = [];

  for (const line of lines) {
    const v = byId.get(line.variantId);
    if (!v) continue;

    const p = v.products;
    const unitPriceCents = p.price_cents + v.price_delta_cents;
    const quantity = Math.min(Math.max(1, line.quantity), v.stock);
    if (quantity < 1) continue;

    const images = (p.product_images ?? [])
      .slice()
      .sort(
        (a, b) =>
          Number(b.is_primary) - Number(a.is_primary) || a.position - b.position,
      );

    resolved.push({
      variantId: v.id,
      product: {
        id: p.id,
        slug: p.slug,
        name: p.name,
        reference: p.reference,
        subtitle: p.subtitle,
        priceCents: p.price_cents,
        compareAtCents: p.compare_at_cents,
        currency: p.currency,
        caseMm: p.case_mm,
        movement: p.movement,
        categorySlug: p.categories?.slug ?? "",
        categoryName: p.categories?.name ?? "",
        collectionSlug: p.collections?.slug ?? null,
        collectionName: p.collections?.name ?? null,
        primaryImage: mediaUrl(images[0]?.storage_path ?? null),
        primaryImageAlt: images[0]?.alt || p.name,
        totalStock: v.stock,
        featured: p.featured,
        hasExperience: false,
      },
      variantLabel:
        [v.finish, v.strap].filter(Boolean).join(" · ") || null,
      unitPriceCents,
      quantity,
      lineTotalCents: unitPriceCents * quantity,
      maxQuantity: v.stock,
    });
  }

  return resolved;
}

/* ------------------------------------------------------------------ *
 * Writes
 * ------------------------------------------------------------------ */

/**
 * insert into enquiries (name, email, phone, product_id, message) values (…);
 *
 * Permitted to anon by the RLS policy "anyone may submit an enquiry".
 * Reading them back is admin-only.
 */
export async function submitEnquiry(input: {
  name: string;
  email: string;
  phone?: string;
  productId?: string;
  message: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabaseBrowser().from("enquiries").insert({
    name: input.name,
    email: input.email,
    phone: input.phone ?? null,
    product_id: input.productId ?? null,
    message: input.message,
  });

  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function subscribe(
  email: string,
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabaseBrowser()
    .from("subscribers")
    .upsert({ email }, { onConflict: "email", ignoreDuplicates: true });

  return error ? { ok: false, error: error.message } : { ok: true };
}

/* ------------------------------------------------------------------ *
 * Checkout — server-side only.
 *
 * create_order() is SECURITY DEFINER and revoked from anon and authenticated,
 * so this must run from a route handler with the service role, after the
 * payment gateway confirms. It prices every line from the database and
 * decrements stock under a row lock.
 *
 *   select * from create_order(
 *     p_email            => $1,
 *     p_shipping_address => $2::jsonb,
 *     p_items            => $3::jsonb,
 *     p_shipping_cents   => $4
 *   );
 * ------------------------------------------------------------------ */

export async function createOrderServerSide(
  admin: ReturnType<typeof import("./supabase").supabaseAdmin>,
  input: {
    email: string;
    shippingAddress: Record<string, unknown>;
    items: { variant_id: string; quantity: number }[];
    customerId?: string;
    shippingCents?: number;
    paymentReference?: string;
    paymentMethod?: string;
  },
) {
  const { data, error } = await admin.rpc("create_order", {
    p_email: input.email,
    p_shipping_address: input.shippingAddress,
    p_items: input.items,
    p_customer_id: input.customerId ?? null,
    p_shipping_cents: input.shippingCents ?? 0,
    p_payment_reference: input.paymentReference ?? null,
    p_payment_method: input.paymentMethod ?? null,
  });

  if (error) throw error;
  return data;
}
