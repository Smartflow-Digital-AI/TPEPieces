-- ============================================================================
-- ATELIER — core commerce schema
--
-- Conventions used throughout:
--   * Money is stored as INTEGER cents in ZAR. Never float. R 18 500,00 = 1850000.
--   * Prices are stored VAT-INCLUSIVE, which is what South African consumer law
--     requires you to display. The VAT portion is derived, not stored:
--     vat = round(gross * 15 / 115).
--   * Every table has created_at / updated_at maintained by a trigger.
--   * Public-facing reads go through the `published` flag, enforced in RLS.
-- ============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------

create type product_status as enum ('draft', 'published', 'archived');
create type order_status as enum (
  'pending',      -- created, awaiting payment
  'paid',
  'fulfilling',
  'shipped',
  'delivered',
  'cancelled',
  'refunded'
);
create type movement_type as enum ('automatic', 'manual', 'quartz', 'solar');

-- ----------------------------------------------------------------------------
-- updated_at trigger
-- ----------------------------------------------------------------------------

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- Collections
-- ----------------------------------------------------------------------------

create table collections (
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

create index collections_published_idx on collections (published, position);

create trigger collections_updated_at
  before update on collections
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- Products
--
-- `specs` is jsonb rather than forty nullable columns: watch specifications
-- vary by model and we render them as a list, never query inside them.
-- The columns that ARE promoted out of jsonb (case_mm, movement, water_
-- resistance_m) are the ones the catalogue filters on.
-- ----------------------------------------------------------------------------

create table products (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique,
  name                text not null,
  reference           text not null unique,        -- e.g. TPE-LIG-BLK
  subtitle            text,
  description         text,
  story               text,                        -- long-form copy

  collection_id       uuid references collections (id) on delete set null,

  price_cents         integer not null check (price_cents >= 0),
  compare_at_cents    integer check (compare_at_cents >= 0),
  currency            char(3) not null default 'ZAR',

  -- Filterable specification
  case_mm             numeric(4,1),
  case_material       text,
  movement            movement_type,
  water_resistance_m  integer,
  power_reserve_hours integer,

  specs               jsonb not null default '{}'::jsonb,

  status              product_status not null default 'draft',
  featured            boolean not null default false,
  position            integer not null default 0,

  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  constraint compare_at_above_price
    check (compare_at_cents is null or compare_at_cents > price_cents)
);

create index products_status_idx     on products (status, position);
create index products_collection_idx on products (collection_id) where status = 'published';
create index products_featured_idx   on products (featured) where status = 'published';
create index products_specs_gin      on products using gin (specs);

create trigger products_updated_at
  before update on products
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- Product images
--
-- `storage_path` is the object path inside the Supabase Storage bucket
-- ('product-media'). The public URL is derived at read time so the project
-- ref can change without rewriting rows.
-- ----------------------------------------------------------------------------

create table product_images (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references products (id) on delete cascade,
  storage_path  text not null,
  alt           text not null default '',
  width         integer,
  height        integer,
  position      integer not null default 0,
  is_primary    boolean not null default false,
  created_at    timestamptz not null default now()
);

create index product_images_product_idx on product_images (product_id, position);

-- At most one primary image per product.
create unique index product_images_one_primary
  on product_images (product_id)
  where is_primary;

-- ----------------------------------------------------------------------------
-- Variants
--
-- A variant is a buyable configuration — strap and case finish. Stock lives
-- here, not on the product.
-- ----------------------------------------------------------------------------

create table product_variants (
  id                uuid primary key default gen_random_uuid(),
  product_id        uuid not null references products (id) on delete cascade,
  sku               text not null unique,
  strap             text,                    -- 'Black alligator', 'Steel bracelet'
  finish            text,                    -- 'Titanium', 'Rose gold'
  price_delta_cents integer not null default 0,
  stock             integer not null default 0 check (stock >= 0),
  position          integer not null default 0,
  active            boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index product_variants_product_idx on product_variants (product_id, position);

create trigger product_variants_updated_at
  before update on product_variants
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- Customers — one row per auth user.
-- ----------------------------------------------------------------------------

create table customers (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       citext not null,
  full_name   text,
  phone       text,
  marketing   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger customers_updated_at
  before update on customers
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- Addresses — South African format.
-- ----------------------------------------------------------------------------

create table addresses (
  id            uuid primary key default gen_random_uuid(),
  customer_id   uuid not null references customers (id) on delete cascade,
  label         text,
  recipient     text not null,
  phone         text,
  line1         text not null,
  line2         text,
  suburb        text,
  city          text not null,
  province      text not null,
  postal_code   text not null,
  country       char(2) not null default 'ZA',
  is_default    boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  constraint province_valid check (province in (
    'Eastern Cape','Free State','Gauteng','KwaZulu-Natal','Limpopo',
    'Mpumalanga','Northern Cape','North West','Western Cape'
  ))
);

create index addresses_customer_idx on addresses (customer_id);

create unique index addresses_one_default
  on addresses (customer_id)
  where is_default;

create trigger addresses_updated_at
  before update on addresses
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- Orders
--
-- Totals are stored, not computed on read: the price of a product changes,
-- but what the customer paid does not.
-- ----------------------------------------------------------------------------

create table orders (
  id                  uuid primary key default gen_random_uuid(),
  order_number        text not null unique,
  customer_id         uuid references customers (id) on delete set null,
  email               citext not null,

  status              order_status not null default 'pending',

  subtotal_cents      integer not null check (subtotal_cents >= 0),
  shipping_cents      integer not null default 0 check (shipping_cents >= 0),
  discount_cents      integer not null default 0 check (discount_cents >= 0),
  total_cents         integer not null check (total_cents >= 0),
  vat_cents           integer not null check (vat_cents >= 0),
  currency            char(3) not null default 'ZAR',

  shipping_address    jsonb not null,   -- snapshot, not a reference
  billing_address     jsonb,

  payment_reference   text,             -- PayFast / Yoco / Peach reference
  payment_method      text,

  notes               text,
  placed_at           timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index orders_customer_idx on orders (customer_id, created_at desc);
create index orders_status_idx   on orders (status, created_at desc);
create index orders_email_idx    on orders (email);

create trigger orders_updated_at
  before update on orders
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- Order lines
--
-- Product name, reference and price are copied in. A line must still read
-- correctly after the product is renamed, repriced or deleted.
-- ----------------------------------------------------------------------------

create table order_items (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid not null references orders (id) on delete cascade,
  variant_id        uuid references product_variants (id) on delete set null,
  product_id        uuid references products (id) on delete set null,

  product_name      text not null,
  product_reference text not null,
  variant_label     text,
  image_path        text,

  unit_price_cents  integer not null check (unit_price_cents >= 0),
  quantity          integer not null check (quantity > 0),
  line_total_cents  integer not null check (line_total_cents >= 0),

  created_at        timestamptz not null default now()
);

create index order_items_order_idx on order_items (order_id);

-- ----------------------------------------------------------------------------
-- Enquiries — the contact form.
-- ----------------------------------------------------------------------------

create table enquiries (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       citext not null,
  phone       text,
  product_id  uuid references products (id) on delete set null,
  message     text not null,
  handled     boolean not null default false,
  created_at  timestamptz not null default now()
);

create index enquiries_unhandled_idx on enquiries (created_at desc) where not handled;

-- ----------------------------------------------------------------------------
-- Newsletter
-- ----------------------------------------------------------------------------

create table subscribers (
  id            uuid primary key default gen_random_uuid(),
  email         citext not null unique,
  confirmed     boolean not null default false,
  created_at    timestamptz not null default now()
);
