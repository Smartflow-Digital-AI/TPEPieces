-- ============================================================================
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

truncate order_items, orders, product_variants, product_images, products,
         collections, category_facets, categories restart identity cascade;

insert into categories (slug, name, tagline, description, hero_image, position, published) values
  ('mens', 'Men''s Collection', 'Business, casual, formal, everyday.', 'Sophisticated watches for business, casual wear, formal occasions and everyday use.', 'lige-moonphase-black-1.jpg', 1, true);
insert into category_facets (category_id, key, label, kind, unit, position)
  select id, 'Movement', 'Movement', 'enum', null, 1
    from categories where slug = 'mens';
insert into category_facets (category_id, key, label, kind, unit, position)
  select id, 'Strap material', 'Strap', 'enum', null, 2
    from categories where slug = 'mens';
insert into categories (slug, name, tagline, description, hero_image, position, published) values
  ('womens', 'Women''s Collection', 'Elegant, fashionable, versatile.', 'Elegant, fashionable timepieces to complement different outfits and occasions.', 'integrated-steel-1.jpg', 2, true);
insert into category_facets (category_id, key, label, kind, unit, position)
  select id, 'Movement', 'Movement', 'enum', null, 1
    from categories where slug = 'womens';
insert into category_facets (category_id, key, label, kind, unit, position)
  select id, 'Strap material', 'Strap', 'enum', null, 2
    from categories where slug = 'womens';
insert into categories (slug, name, tagline, description, hero_image, position, published) values
  ('premium', 'Premium Collection', 'Bold, sophisticated, luxury-inspired.', 'Bold, sophisticated and luxury-inspired designs for customers looking to make a statement.', 'aokulasic-engraved-1.jpg', 3, true);
insert into category_facets (category_id, key, label, kind, unit, position)
  select id, 'Movement', 'Movement', 'enum', null, 1
    from categories where slug = 'premium';
insert into category_facets (category_id, key, label, kind, unit, position)
  select id, 'Case finish', 'Case finish', 'enum', null, 2
    from categories where slug = 'premium';
insert into categories (slug, name, tagline, description, hero_image, position, published) values
  ('couples', 'Couples'' Collection', 'Matching pairs for two.', 'Matching and complementary watches for couples, anniversaries and special occasions.', 'lige-moonphase-white-sheet.jpg', 4, true);
insert into category_facets (category_id, key, label, kind, unit, position)
  select id, 'Movement', 'Movement', 'enum', null, 1
    from categories where slug = 'couples';
insert into categories (slug, name, tagline, description, hero_image, position, published) values
  ('gift-sets', 'Gift Sets & Combos', 'Ready to give.', 'Watch combinations and gift packages for birthdays, graduations, anniversaries and festive celebrations.', 'sewor-skeleton-1.jpg', 5, true);

insert into collections (slug, name, tagline, description, hero_image, position, published, category_id)
  select 'skeleton', 'Skeleton', 'The movement on show.', 'Open-worked dials that leave the mechanism visible from the front.', 'sewor-skeleton-1.jpg', 1, true, id
    from categories where slug = 'mens';
insert into collections (slug, name, tagline, description, hero_image, position, published, category_id)
  select 'chronograph', 'Chronograph', 'Multiple dials, one glance.', 'Multi-register dials with moonphase and date complications.', 'lige-moonphase-black-1.jpg', 2, true, id
    from categories where slug = 'mens';

-- LIGE Moonphase Chronograph -------------------------------------------------------
with cat as (select id from categories where slug = 'mens'),
col as (select id from collections where slug = 'chronograph'),
ins as (
  insert into products (
    slug, name, reference, subtitle, description, story,
    category_id, collection_id,
    price_cents, compare_at_cents, currency,
    case_mm, case_material, movement, water_resistance_m, power_reserve_hours,
    specs, status, featured, position
  )
  select 'lige-moonphase-black', 'LIGE Moonphase Chronograph', 'TPE-LIG-BLK', 'Black dial · leather strap',
         'A multi-register chronograph with a moonphase display and date window, on a black leather strap. Dressy enough for a suit, legible enough for every day.', 'Three sub-dials, a moonphase at twelve and a date at three — a lot of information on one dial, laid out so it still reads at a glance. The applied Roman and Arabic numerals catch light against the matt black, and the polished steel case keeps the whole thing from looking busy.',
         cat.id, (select id from col),
         129900, 159900, 'ZAR',
         42, 'Stainless steel', 'quartz'::movement_type,
         null, null,
         '{"Brand":{"value":"LIGE","order":1},"Dial colour":{"value":"Black","order":2},"Dial diameter":{"value":"42 mm","order":3},"Dial thickness":{"value":"11 mm","order":4},"Band length":{"value":"24 cm","order":5},"Band width":{"value":"22 mm","order":6},"Strap material":{"value":"Leather","order":7},"Movement":{"value":"Quartz","order":8},"Weight":{"value":"55.6 g","order":9},"Complications":{"value":"Moonphase, 24-hour, date","order":10},"Model reference":{"value":"To be confirmed","order":11},"Water resistance":{"value":"To be confirmed","order":12}}'::jsonb, 'published', true, 1
    from cat
  returning id
)
insert into product_images (product_id, storage_path, alt, width, height, position, is_primary)
select ins.id, v.path, v.alt, v.w, v.h, v.pos, v.prim from ins, (values
  ('lige-moonphase-black-1.jpg', 'LIGE moonphase chronograph with black dial, worn with a suit cuff', 1170, 1054, 1, true)
) as v(path, alt, w, h, pos, prim);
insert into product_variants (product_id, sku, strap, finish, price_delta_cents, stock, position, active)
select p.id, v.sku, v.strap, v.finish, v.delta, v.stock, v.pos, true
  from products p, (values
  ('TPE-LIG-BLK-22', 'Black leather', 'Steel', 0, 6, 1)
) as v(sku, strap, finish, delta, stock, pos)
 where p.slug = 'lige-moonphase-black';

-- LIGE Moonphase Chronograph -------------------------------------------------------
with cat as (select id from categories where slug = 'mens'),
col as (select id from collections where slug = 'chronograph'),
ins as (
  insert into products (
    slug, name, reference, subtitle, description, story,
    category_id, collection_id,
    price_cents, compare_at_cents, currency,
    case_mm, case_material, movement, water_resistance_m, power_reserve_hours,
    specs, status, featured, position
  )
  select 'lige-moonphase-white', 'LIGE Moonphase Chronograph', 'TPE-LIG-WHT', 'White dial · leather strap',
         'The same multi-register chronograph in white, with a guilloché centre and blued moonphase disc. The dress option of the pair.', 'White dials are harder to get right than black ones — every misalignment shows. The textured centres of the sub-dials give the face depth, and the blued moonphase aperture is the only colour anywhere on the watch.',
         cat.id, (select id from col),
         129900, null, 'ZAR',
         42, 'Stainless steel', 'quartz'::movement_type,
         null, null,
         '{"Brand":{"value":"LIGE","order":1},"Dial colour":{"value":"White","order":2},"Dial diameter":{"value":"42 mm / 1.65 in","order":3},"Dial thickness":{"value":"11 mm / 0.433 in","order":4},"Band length":{"value":"24 cm / 9.45 in","order":5},"Band width":{"value":"22 mm / 0.866 in","order":6},"Strap material":{"value":"Leather","order":7},"Movement":{"value":"Quartz","order":8},"Weight":{"value":"55.6 g","order":9},"Complications":{"value":"Moonphase, 24-hour, date","order":10},"Model reference":{"value":"To be confirmed","order":11},"Water resistance":{"value":"To be confirmed","order":12}}'::jsonb, 'published', true, 2
    from cat
  returning id
)
insert into product_images (product_id, storage_path, alt, width, height, position, is_primary)
select ins.id, v.path, v.alt, v.w, v.h, v.pos, v.prim from ins, (values
  ('lige-moonphase-white-sheet.jpg', 'LIGE moonphase chronograph with white dial, shown from four angles with dimensions', 1280, 1120, 1, true)
) as v(path, alt, w, h, pos, prim);
insert into product_variants (product_id, sku, strap, finish, price_delta_cents, stock, position, active)
select p.id, v.sku, v.strap, v.finish, v.delta, v.stock, v.pos, true
  from products p, (values
  ('TPE-LIG-WHT-22', 'Black leather', 'Steel', 0, 5, 1)
) as v(sku, strap, finish, delta, stock, pos)
 where p.slug = 'lige-moonphase-white';

-- AOKULASIC Engraved Skeleton -------------------------------------------------------
with cat as (select id from categories where slug = 'premium'),
col as (select id from collections where slug = null),
ins as (
  insert into products (
    slug, name, reference, subtitle, description, story,
    category_id, collection_id,
    price_cents, compare_at_cents, currency,
    case_mm, case_material, movement, water_resistance_m, power_reserve_hours,
    specs, status, featured, position
  )
  select 'aokulasic-engraved-skeleton', 'AOKULASIC Engraved Skeleton', 'TPE-AOK-ENG', 'Automatic · engraved case · brown leather',
         'An automatic skeleton with a deeply engraved case and bezel, Roman numerals on an open chapter ring, and a brown leather strap.', 'The engraving runs right around the case and over the lugs, which is where most engraved watches stop. Underneath it the dial is fully open — gear train, bridges and all — with the Roman numerals floating on a ring above the movement. It is the loudest watch in the collection and makes no apology for it.',
         cat.id, (select id from col),
         219900, null, 'ZAR',
         null, 'Engraved steel', 'automatic'::movement_type,
         null, null,
         '{"Brand":{"value":"AOKULASIC","order":1},"Movement":{"value":"Automatic","order":2},"Dial":{"value":"Open-worked skeleton, Roman numerals","order":3},"Case finish":{"value":"Engraved, polished silver tone","order":4},"Strap material":{"value":"Brown leather","order":5},"Case diameter":{"value":"To be confirmed","order":6},"Case thickness":{"value":"To be confirmed","order":7},"Band width":{"value":"To be confirmed","order":8},"Water resistance":{"value":"To be confirmed","order":9},"Model reference":{"value":"To be confirmed","order":10}}'::jsonb, 'published', true, 3
    from cat
  returning id
)
insert into product_images (product_id, storage_path, alt, width, height, position, is_primary)
select ins.id, v.path, v.alt, v.w, v.h, v.pos, v.prim from ins, (values
  ('aokulasic-engraved-1.jpg', 'AOKULASIC engraved skeleton automatic on a brown leather strap', 1170, 1008, 1, true)
) as v(path, alt, w, h, pos, prim);
insert into product_variants (product_id, sku, strap, finish, price_delta_cents, stock, position, active)
select p.id, v.sku, v.strap, v.finish, v.delta, v.stock, v.pos, true
  from products p, (values
  ('TPE-AOK-ENG-BRN', 'Brown leather', 'Engraved steel', 0, 3, 1)
) as v(sku, strap, finish, delta, stock, pos)
 where p.slug = 'aokulasic-engraved-skeleton';

-- Cushion Skeleton -------------------------------------------------------
with cat as (select id from categories where slug = 'premium'),
col as (select id from collections where slug = null),
ins as (
  insert into products (
    slug, name, reference, subtitle, description, story,
    category_id, collection_id,
    price_cents, compare_at_cents, currency,
    case_mm, case_material, movement, water_resistance_m, power_reserve_hours,
    specs, status, featured, position
  )
  select 'cushion-skeleton', 'Cushion Skeleton', 'TPE-CSH-SKL', 'Cushion case · set bezel · brown leather',
         'A cushion-cased skeleton with a decorated bezel, Roman chapter ring and gold-toned hands over an open movement.', 'Cushion cases are an older shape and a harder one to make — four different radii meeting at the corners, none of which can be turned on a lathe. The decorated bezel and set lugs give it a vintage feel that the open dial then undercuts completely.',
         cat.id, (select id from col),
         184900, 214900, 'ZAR',
         null, 'Steel', null,
         null, null,
         '{"Case shape":{"value":"Cushion","order":1},"Dial":{"value":"Open-worked skeleton, Roman chapter ring","order":2},"Case finish":{"value":"Decorated silver tone","order":3},"Strap material":{"value":"Brown leather, contrast stitch","order":4},"Brand":{"value":"To be confirmed","order":5},"Movement":{"value":"To be confirmed","order":6},"Case diameter":{"value":"To be confirmed","order":7},"Band width":{"value":"To be confirmed","order":8},"Water resistance":{"value":"To be confirmed","order":9},"Model reference":{"value":"To be confirmed","order":10}}'::jsonb, 'published', false, 4
    from cat
  returning id
)
insert into product_images (product_id, storage_path, alt, width, height, position, is_primary)
select ins.id, v.path, v.alt, v.w, v.h, v.pos, v.prim from ins, (values
  ('cushion-skeleton-1.jpg', 'Cushion-cased skeleton watch on a brown leather strap', 1169, 1045, 1, true)
) as v(path, alt, w, h, pos, prim);
insert into product_variants (product_id, sku, strap, finish, price_delta_cents, stock, position, active)
select p.id, v.sku, v.strap, v.finish, v.delta, v.stock, v.pos, true
  from products p, (values
  ('TPE-CSH-SKL-BRN', 'Brown leather', 'Steel', 0, 4, 1)
) as v(sku, strap, finish, delta, stock, pos)
 where p.slug = 'cushion-skeleton';

-- SEWOR Skeleton -------------------------------------------------------
with cat as (select id from categories where slug = 'mens'),
col as (select id from collections where slug = 'skeleton'),
ins as (
  insert into products (
    slug, name, reference, subtitle, description, story,
    category_id, collection_id,
    price_cents, compare_at_cents, currency,
    case_mm, case_material, movement, water_resistance_m, power_reserve_hours,
    specs, status, featured, position
  )
  select 'sewor-skeleton', 'SEWOR Skeleton', 'TPE-SEW-SKL', 'Mechanical · Roman numerals · black leather',
         'A classic round skeleton with applied Roman numerals around an open movement, on a black leather strap.', 'The quiet one. A plain round case, a black leather strap and nothing on the dial but the numerals and the mechanism behind them. It is the watch in this collection that works with absolutely anything.',
         cat.id, (select id from col),
         99900, null, 'ZAR',
         null, 'Stainless steel', 'manual'::movement_type,
         null, null,
         '{"Brand":{"value":"SEWOR","order":1},"Dial":{"value":"Open-worked skeleton, Roman numerals","order":2},"Case finish":{"value":"Polished steel","order":3},"Strap material":{"value":"Black leather","order":4},"Movement":{"value":"Mechanical","order":5},"Case diameter":{"value":"To be confirmed","order":6},"Band width":{"value":"To be confirmed","order":7},"Water resistance":{"value":"To be confirmed","order":8},"Model reference":{"value":"To be confirmed","order":9}}'::jsonb, 'published', false, 5
    from cat
  returning id
)
insert into product_images (product_id, storage_path, alt, width, height, position, is_primary)
select ins.id, v.path, v.alt, v.w, v.h, v.pos, v.prim from ins, (values
  ('sewor-skeleton-1.jpg', 'SEWOR skeleton watch with Roman numerals on a black leather strap', 1170, 1059, 1, true)
) as v(path, alt, w, h, pos, prim);
insert into product_variants (product_id, sku, strap, finish, price_delta_cents, stock, position, active)
select p.id, v.sku, v.strap, v.finish, v.delta, v.stock, v.pos, true
  from products p, (values
  ('TPE-SEW-SKL-BLK', 'Black leather', 'Steel', 0, 8, 1)
) as v(sku, strap, finish, delta, stock, pos)
 where p.slug = 'sewor-skeleton';

-- Integrated Bracelet Steel -------------------------------------------------------
with cat as (select id from categories where slug = 'womens'),
col as (select id from collections where slug = null),
ins as (
  insert into products (
    slug, name, reference, subtitle, description, story,
    category_id, collection_id,
    price_cents, compare_at_cents, currency,
    case_mm, case_material, movement, water_resistance_m, power_reserve_hours,
    specs, status, featured, position
  )
  select 'integrated-steel', 'Integrated Bracelet Steel', 'TPE-INT-STL', 'Brushed steel · integrated bracelet',
         'A brushed steel watch with an integrated bracelet and a clean silver dial — no numerals, no date, nothing but the time.', 'The most versatile shape in the collection and the easiest to wear. The bracelet leaves the case without a visible join, the dial carries only applied batons, and the whole thing sits flat under a cuff. It suits a smaller wrist as readily as a larger one, which is why it sits in both the women''s and men''s edits.',
         cat.id, (select id from col),
         164900, null, 'ZAR',
         null, 'Brushed stainless steel', null,
         null, null,
         '{"Case finish":{"value":"Brushed stainless steel","order":1},"Bracelet":{"value":"Integrated steel, folding clasp","order":2},"Dial colour":{"value":"Silver","order":3},"Dial":{"value":"Applied baton indices, no date","order":4},"Strap material":{"value":"Steel bracelet","order":5},"Brand":{"value":"To be confirmed","order":6},"Movement":{"value":"To be confirmed","order":7},"Case diameter":{"value":"To be confirmed","order":8},"Water resistance":{"value":"To be confirmed","order":9},"Model reference":{"value":"To be confirmed","order":10}}'::jsonb, 'published', true, 6
    from cat
  returning id
)
insert into product_images (product_id, storage_path, alt, width, height, position, is_primary)
select ins.id, v.path, v.alt, v.w, v.h, v.pos, v.prim from ins, (values
  ('integrated-steel-1.jpg', 'Brushed steel watch with an integrated bracelet and silver dial', 1024, 1024, 1, true)
) as v(path, alt, w, h, pos, prim);
insert into product_variants (product_id, sku, strap, finish, price_delta_cents, stock, position, active)
select p.id, v.sku, v.strap, v.finish, v.delta, v.stock, v.pos, true
  from products p, (values
  ('TPE-INT-STL-BRC', 'Steel bracelet', 'Brushed steel', 0, 5, 1)
) as v(sku, strap, finish, delta, stock, pos)
 where p.slug = 'integrated-steel';

-- His & Hers Pair -------------------------------------------------------
with cat as (select id from categories where slug = 'couples'),
col as (select id from collections where slug = null),
ins as (
  insert into products (
    slug, name, reference, subtitle, description, story,
    category_id, collection_id,
    price_cents, compare_at_cents, currency,
    case_mm, case_material, movement, water_resistance_m, power_reserve_hours,
    specs, status, featured, position
  )
  select 'his-and-hers-pair', 'His & Hers Pair', 'TPE-SET-PAIR', 'Two watches · matched set',
         'The LIGE Moonphase in black paired with the Integrated Bracelet Steel — one dress chronograph, one everyday bracelet watch, boxed together.', 'Matching watches rarely suit both people. This pairs two watches that look related rather than identical: the same brushed steel, the same restraint, two completely different wrists.',
         cat.id, (select id from col),
         279900, 294800, 'ZAR',
         null, 'Stainless steel', null,
         null, null,
         '{"Contents":{"value":"Two watches","order":1},"Includes":{"value":"LIGE Moonphase Chronograph, black dial","order":2},"Includes ":{"value":"Integrated Bracelet Steel","order":3},"Presentation":{"value":"Gift boxed","order":4},"Occasion":{"value":"Anniversaries, weddings, engagements","order":5},"Gift message":{"value":"Add one at checkout","order":6}}'::jsonb, 'published', false, 7
    from cat
  returning id
)
insert into product_images (product_id, storage_path, alt, width, height, position, is_primary)
select ins.id, v.path, v.alt, v.w, v.h, v.pos, v.prim from ins, (values
  ('lige-moonphase-white-sheet.jpg', 'His and hers watch pairing, gift boxed', 1280, 1120, 1, true),
  ('integrated-steel-1.jpg', 'The integrated bracelet watch included in the pair', 1024, 1024, 2, false)
) as v(path, alt, w, h, pos, prim);
insert into product_variants (product_id, sku, strap, finish, price_delta_cents, stock, position, active)
select p.id, v.sku, v.strap, v.finish, v.delta, v.stock, v.pos, true
  from products p, (values
  ('TPE-SET-PAIR-01', 'Leather and steel', 'Steel', 0, 3, 1)
) as v(sku, strap, finish, delta, stock, pos)
 where p.slug = 'his-and-hers-pair';

-- Skeleton Gift Set -------------------------------------------------------
with cat as (select id from categories where slug = 'gift-sets'),
col as (select id from collections where slug = null),
ins as (
  insert into products (
    slug, name, reference, subtitle, description, story,
    category_id, collection_id,
    price_cents, compare_at_cents, currency,
    case_mm, case_material, movement, water_resistance_m, power_reserve_hours,
    specs, status, featured, position
  )
  select 'skeleton-gift-set', 'Skeleton Gift Set', 'TPE-SET-SKL', 'Watch, box and spare strap',
         'The SEWOR Skeleton presented with a gift box and a spare leather strap. Ready to give as it arrives.', 'A watch is a good gift and a badly wrapped one is not. This arrives boxed, with a second strap so the recipient can change the look, and a card you can have us write.',
         cat.id, (select id from col),
         124900, 139900, 'ZAR',
         null, 'Stainless steel', 'manual'::movement_type,
         null, null,
         '{"Contents":{"value":"One watch, gift box, spare strap","order":1},"Watch":{"value":"SEWOR Skeleton","order":2},"Spare strap":{"value":"Brown leather","order":3},"Presentation":{"value":"Gift boxed with card","order":4},"Occasion":{"value":"Birthdays, graduations, festive","order":5},"Gift message":{"value":"Add one at checkout","order":6}}'::jsonb, 'published', false, 8
    from cat
  returning id
)
insert into product_images (product_id, storage_path, alt, width, height, position, is_primary)
select ins.id, v.path, v.alt, v.w, v.h, v.pos, v.prim from ins, (values
  ('sewor-skeleton-1.jpg', 'Skeleton watch gift set with box and spare strap', 1170, 1059, 1, true)
) as v(path, alt, w, h, pos, prim);
insert into product_variants (product_id, sku, strap, finish, price_delta_cents, stock, position, active)
select p.id, v.sku, v.strap, v.finish, v.delta, v.stock, v.pos, true
  from products p, (values
  ('TPE-SET-SKL-01', 'Black leather, spare brown', 'Steel', 0, 6, 1)
) as v(sku, strap, finish, delta, stock, pos)
 where p.slug = 'skeleton-gift-set';

commit;
