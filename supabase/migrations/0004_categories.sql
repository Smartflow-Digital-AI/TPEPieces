-- ============================================================================
-- Categories.
--
-- The original schema had one level: collections (Skeleton, Chronograph,
-- Integrated, Sport). Those are kinds of watch. The moment the shop sells
-- anything that is not a watch, "Equipment" has to sit above them rather
-- than beside them, and filters stop being universal — a winder has no
-- movement type and a timegrapher has no case diameter.
--
-- So: categories on top, collections inside them, and filters defined as
-- data per category rather than hard-coded per column.
-- ============================================================================

create table categories (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  name          text not null,
  tagline       text,
  description   text,
  hero_image    text,
  position      integer not null default 0,
  published     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index categories_published_idx on categories (published, position);

create trigger categories_updated_at
  before update on categories
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- Facets: one row per filter control, per category.
--
-- `key` matches either a promoted column on products (movement, case_mm) or
-- a key inside products.specs. Adding "Battery life" to Instruments is an
-- insert, not a deploy.
-- ----------------------------------------------------------------------------

create table category_facets (
  id          uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories (id) on delete cascade,
  key         text not null,
  label       text not null,
  kind        text not null check (kind in ('enum', 'range', 'bool')),
  unit        text,
  position    integer not null default 0,
  unique (category_id, key)
);

create index category_facets_category_idx on category_facets (category_id, position);

-- ----------------------------------------------------------------------------
-- Wire the existing tables up.
--
-- products.category_id is NOT NULL at the end of this migration, but it is
-- added nullable and backfilled first — the table already has rows, and a
-- NOT NULL column with no default cannot be added to a populated table.
-- ----------------------------------------------------------------------------

alter table collections add column category_id uuid references categories (id) on delete cascade;
alter table products    add column category_id uuid references categories (id) on delete set null;

insert into categories (slug, name, tagline, description, hero_image, position)
values
  ('watches', 'Watches', 'The reason the house exists.',
   'Ten references, assembled in Johannesburg in series small enough that the watchmaker who built yours can tell you which one it was.',
   'meridian-01-2.jpg', 1),
  ('equipment', 'Equipment', 'What a watch lives in between wearings.',
   'Winders, rolls, cases and straps. Chosen the same way the watches are — by whether the thing is built properly, not by what it costs to make.',
   'eq-winder-1.jpg', 2),
  ('instruments', 'Instruments', 'Bench tools, sold at bench prices.',
   'The instruments on our own bench. We sell them because people kept asking what we use, and because a watch looked after properly outlives the person who bought it.',
   'in-timegrapher-1.jpg', 3);

-- Everything that existed before this migration is a watch.
update collections set category_id = (select id from categories where slug = 'watches');
update products    set category_id = (select id from categories where slug = 'watches');

alter table collections alter column category_id set not null;
alter table products    alter column category_id set not null;

create index products_category_idx on products (category_id) where status = 'published';
create index collections_category_idx on collections (category_id, position);

-- A collection and the products in it must belong to the same category,
-- or /shop/instruments/skeleton starts returning watches.
create or replace function check_collection_category()
returns trigger
language plpgsql
as $$
begin
  if new.collection_id is not null then
    if (select category_id from collections where id = new.collection_id)
       is distinct from new.category_id then
      raise exception
        'Product category does not match the category of its collection';
    end if;
  end if;
  return new;
end;
$$;

create trigger products_category_matches_collection
  before insert or update of category_id, collection_id on products
  for each row execute function check_collection_category();

-- ----------------------------------------------------------------------------
-- Facet definitions
-- ----------------------------------------------------------------------------

insert into category_facets (category_id, key, label, kind, unit, position)
select c.id, v.key, v.label, v.kind, v.unit, v.pos
  from categories c, (values
    ('watches',     'movement',           'Movement',         'enum',  null, 1),
    ('watches',     'caseMm',             'Case size',        'range', 'mm', 2),
    ('watches',     'water_resistance_m', 'Water resistance', 'range', 'm',  3),
    ('equipment',   'Material',           'Material',         'enum',  null, 1),
    ('equipment',   'Capacity',           'Capacity',         'enum',  null, 2),
    ('instruments', 'Power',              'Power',            'enum',  null, 1),
    ('instruments', 'Use',                'Use',              'enum',  null, 2)
  ) as v(cat, key, label, kind, unit, pos)
 where c.slug = v.cat;

-- ----------------------------------------------------------------------------
-- Enum facet options are derived, never stored.
--
-- A stored option list goes stale the moment a product is edited, and a
-- filter that returns nothing is worse than no filter at all.
-- ----------------------------------------------------------------------------

create or replace function distinct_facet_values(p_category_slug text)
returns table (key text, values text[])
language sql
stable
security invoker
as $$
  select f.key,
         array_agg(distinct v.val order by v.val) as values
    from category_facets f
    join categories c on c.id = f.category_id
    join products   p on p.category_id = c.id and p.status = 'published'
    cross join lateral (
      select case
               when f.key = 'movement' then p.movement::text
               else p.specs -> f.key ->> 'value'
             end as val
    ) v
   where c.slug = p_category_slug
     and f.kind = 'enum'
     and v.val is not null
   group by f.key;
$$;

grant execute on function distinct_facet_values(text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- RLS for the new tables — same posture as the rest of the catalogue.
-- ----------------------------------------------------------------------------

alter table categories      enable row level security;
alter table category_facets enable row level security;

create policy "categories readable when published"
  on categories for select
  using (published or is_admin());

create policy "categories writable by admin"
  on categories for all
  using (is_admin()) with check (is_admin());

create policy "facets readable for published categories"
  on category_facets for select
  using (
    is_admin() or exists (
      select 1 from categories c
      where c.id = category_facets.category_id and c.published
    )
  );

create policy "facets writable by admin"
  on category_facets for all
  using (is_admin()) with check (is_admin());

-- ----------------------------------------------------------------------------
-- The catalogue view gains the category.
-- ----------------------------------------------------------------------------

drop view if exists catalogue_products;

create view catalogue_products as
select
  p.id,
  p.slug,
  p.name,
  p.reference,
  p.subtitle,
  p.description,
  p.price_cents,
  p.compare_at_cents,
  p.currency,
  p.case_mm,
  p.case_material,
  p.movement,
  p.water_resistance_m,
  p.power_reserve_hours,
  p.specs,
  p.featured,
  p.position,
  cat.slug as category_slug,
  cat.name as category_name,
  col.slug as collection_slug,
  col.name as collection_name,
  (
    select pi.storage_path
      from product_images pi
     where pi.product_id = p.id
     order by pi.is_primary desc, pi.position asc
     limit 1
  ) as primary_image,
  coalesce((
    select sum(v.stock)
      from product_variants v
     where v.product_id = p.id and v.active
  ), 0) as total_stock
from products p
join categories cat on cat.id = p.category_id
left join collections col on col.id = p.collection_id
where p.status = 'published';

alter view catalogue_products set (security_invoker = on);
