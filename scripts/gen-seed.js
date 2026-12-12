/**
 * Regenerate supabase/seed.sql from src/lib/shop/dummy.ts.
 *
 *   node scripts/gen-seed.js > supabase/seed.sql
 *
 * The dummy catalogue is the single source of truth for product content, so
 * the seed is derived from it rather than maintained alongside it. Editing
 * seed.sql by hand means the two disagree the first time a price changes.
 *
 * dummy.ts is read and evaluated rather than imported: it is TypeScript, and
 * standing up a compiler for two array literals is not worth it. Stripping
 * the imports and the type annotations leaves valid JavaScript.
 */

const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");

function load() {
  const src = fs.readFileSync(
    path.join(root, "src", "lib", "shop", "dummy.ts"),
    "utf8",
  );
  const js = src
    .replace(/^import[\s\S]*?from\s+["'].*?["'];\s*$/gm, "")
    .replace(/:\s*(Category|Collection|Product)\[\]/g, "")
    .replace(/export const/g, "const");
  return new Function(js + "\nreturn { CATEGORIES, COLLECTIONS, PRODUCTS };")();
}

/** Single-quote and escape for SQL. */
const q = (v) =>
  v === null || v === undefined
    ? "null"
    : `'${String(v).replace(/'/g, "''")}'`;

const n = (v) => (v === null || v === undefined ? "null" : v);

/** public/products/x.jpg -> x.jpg, which is the path inside the bucket. */
const bucketPath = (src) => (src || "").replace("/products/", "");

function main() {
  const { CATEGORIES, COLLECTIONS, PRODUCTS } = load();
  const out = [];

  out.push(`-- ============================================================================
-- Seed data — GENERATED. Do not edit by hand.
--
--   node scripts/gen-seed.js > supabase/seed.sql
--
-- Source of truth is src/lib/shop/dummy.ts, so the shop's dummy catalogue
-- and the database can never disagree about what is for sale.
--
-- Image paths are bare filenames: upload public/products/* into the
-- 'product-media' bucket at its root and they resolve.
-- ============================================================================

begin;

truncate order_items, orders, product_variants, product_images, products,\n         collections, category_facets, categories restart identity cascade;
`);

  for (const c of CATEGORIES) {
    out.push(
      `insert into categories (slug, name, tagline, description, hero_image, position, published) values
  (${q(c.slug)}, ${q(c.name)}, ${q(c.tagline)}, ${q(c.description)}, ${q(bucketPath(c.heroImage))}, ${c.position}, true);`,
    );
    for (const [i, f] of (c.facets ?? []).entries()) {
      out.push(
        `insert into category_facets (category_id, key, label, kind, unit, position)
  select id, ${q(f.key)}, ${q(f.label)}, ${q(f.kind)}, ${q(f.unit ?? null)}, ${i + 1}
    from categories where slug = ${q(c.slug)};`,
      );
    }
  }
  out.push("");

  for (const c of COLLECTIONS) {
    out.push(
      `insert into collections (slug, name, tagline, description, hero_image, position, published, category_id)
  select ${q(c.slug)}, ${q(c.name)}, ${q(c.tagline)}, ${q(c.description)}, ${q(bucketPath(c.heroImage))}, ${c.position}, true, id
    from categories where slug = ${q(c.categorySlug)};`,
    );
  }
  out.push("");

  for (const p of PRODUCTS) {
    // jsonb does not preserve key order, so each entry carries its own.
    const specs = {};
    p.specs.forEach((s, i) => {
      specs[s.label] = { value: s.value, order: i + 1 };
    });
    if (p.hasExperience) specs.has_experience = { value: true, order: 0 };

    out.push(
      `-- ${p.name} -------------------------------------------------------`,
    );
    out.push(`with cat as (select id from categories where slug = ${q(p.categorySlug)}),
col as (select id from collections where slug = ${q(p.collectionSlug)}),
ins as (
  insert into products (
    slug, name, reference, subtitle, description, story,
    category_id, collection_id,
    price_cents, compare_at_cents, currency,
    case_mm, case_material, movement, water_resistance_m, power_reserve_hours,
    specs, status, featured, position
  )
  select ${q(p.slug)}, ${q(p.name)}, ${q(p.reference)}, ${q(p.subtitle)},
         ${q(p.description)}, ${q(p.story)},
         cat.id, (select id from col),
         ${p.priceCents}, ${n(p.compareAtCents)}, 'ZAR',
         ${n(p.caseMm)}, ${q(p.caseMaterial)}, ${p.movement ? `'${p.movement}'::movement_type` : "null"},
         ${n(p.waterResistanceM)}, ${n(p.powerReserveHours)},
         ${q(JSON.stringify(specs))}::jsonb, 'published', ${p.featured}, ${p.position}
    from cat
  returning id
)
insert into product_images (product_id, storage_path, alt, width, height, position, is_primary)
select ins.id, v.path, v.alt, v.w, v.h, v.pos, v.prim from ins, (values
${p.images
  .map(
    (i) =>
      `  (${q(bucketPath(i.src))}, ${q(i.alt)}, ${i.width}, ${i.height}, ${i.position}, ${i.isPrimary})`,
  )
  .join(",\n")}
) as v(path, alt, w, h, pos, prim);`);

    out.push(`insert into product_variants (product_id, sku, strap, finish, price_delta_cents, stock, position, active)
select p.id, v.sku, v.strap, v.finish, v.delta, v.stock, v.pos, true
  from products p, (values
${p.variants
  .map(
    (v) =>
      `  (${q(v.sku)}, ${q(v.strap)}, ${q(v.finish)}, ${v.priceDeltaCents}, ${v.stock}, ${v.position})`,
  )
  .join(",\n")}
) as v(sku, strap, finish, delta, stock, pos)
 where p.slug = ${q(p.slug)};`);
    out.push("");
  }

  out.push("commit;");

  process.stdout.write(out.join("\n") + "\n");
  process.stderr.write(
    `${COLLECTIONS.length} collections, ${PRODUCTS.length} products, ` +
      `${PRODUCTS.reduce((a, p) => a + p.images.length, 0)} images, ` +
      `${PRODUCTS.reduce((a, p) => a + p.variants.length, 0)} variants\n`,
  );
}

main();
