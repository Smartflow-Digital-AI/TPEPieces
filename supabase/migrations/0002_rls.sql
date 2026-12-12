-- ============================================================================
-- Row Level Security
--
-- Default posture: the anon key can read the published catalogue and nothing
-- else. It can insert an enquiry or a newsletter signup. Everything to do with
-- a customer, an order or an address is locked to the owning auth user.
--
-- Order creation is deliberately NOT granted to anon. Carts are client-side;
-- the order is written by a server-side route using the service role after the
-- payment gateway confirms. A browser that can insert its own paid order is a
-- shop that gives away watches.
-- ============================================================================

alter table collections      enable row level security;
alter table products         enable row level security;
alter table product_images   enable row level security;
alter table product_variants enable row level security;
alter table customers        enable row level security;
alter table addresses        enable row level security;
alter table orders           enable row level security;
alter table order_items      enable row level security;
alter table enquiries        enable row level security;
alter table subscribers      enable row level security;

-- ----------------------------------------------------------------------------
-- Admin check.
--
-- Set `{"role": "admin"}` in a user's app_metadata to grant it. app_metadata
-- is not writable from the client, unlike user_metadata — that distinction is
-- the whole security boundary here, so don't switch it.
-- ----------------------------------------------------------------------------

create or replace function is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

-- ----------------------------------------------------------------------------
-- Catalogue — public read of published rows only.
-- ----------------------------------------------------------------------------

create policy "collections readable when published"
  on collections for select
  using (published or is_admin());

create policy "collections writable by admin"
  on collections for all
  using (is_admin()) with check (is_admin());

create policy "products readable when published"
  on products for select
  using (status = 'published' or is_admin());

create policy "products writable by admin"
  on products for all
  using (is_admin()) with check (is_admin());

create policy "images readable for published products"
  on product_images for select
  using (
    is_admin() or exists (
      select 1 from products p
      where p.id = product_images.product_id
        and p.status = 'published'
    )
  );

create policy "images writable by admin"
  on product_images for all
  using (is_admin()) with check (is_admin());

create policy "variants readable for published products"
  on product_variants for select
  using (
    is_admin() or (
      active and exists (
        select 1 from products p
        where p.id = product_variants.product_id
          and p.status = 'published'
      )
    )
  );

create policy "variants writable by admin"
  on product_variants for all
  using (is_admin()) with check (is_admin());

-- ----------------------------------------------------------------------------
-- Customers — own row only.
-- ----------------------------------------------------------------------------

create policy "customers read own"
  on customers for select
  using (id = auth.uid() or is_admin());

create policy "customers insert own"
  on customers for insert
  with check (id = auth.uid());

create policy "customers update own"
  on customers for update
  using (id = auth.uid()) with check (id = auth.uid());

-- ----------------------------------------------------------------------------
-- Addresses — own rows only.
-- ----------------------------------------------------------------------------

create policy "addresses read own"
  on addresses for select
  using (customer_id = auth.uid() or is_admin());

create policy "addresses write own"
  on addresses for all
  using (customer_id = auth.uid())
  with check (customer_id = auth.uid());

-- ----------------------------------------------------------------------------
-- Orders — read own, never write from the client.
-- ----------------------------------------------------------------------------

create policy "orders read own"
  on orders for select
  using (customer_id = auth.uid() or is_admin());

create policy "orders admin write"
  on orders for all
  using (is_admin()) with check (is_admin());

create policy "order items read own"
  on order_items for select
  using (
    is_admin() or exists (
      select 1 from orders o
      where o.id = order_items.order_id
        and o.customer_id = auth.uid()
    )
  );

create policy "order items admin write"
  on order_items for all
  using (is_admin()) with check (is_admin());

-- ----------------------------------------------------------------------------
-- Enquiries and subscribers — anyone may submit, only admin may read.
--
-- Without the admin-only select, the anon key could enumerate every message
-- and email address the form has ever collected.
-- ----------------------------------------------------------------------------

create policy "anyone may submit an enquiry"
  on enquiries for insert
  with check (true);

create policy "enquiries readable by admin"
  on enquiries for select
  using (is_admin());

create policy "enquiries writable by admin"
  on enquiries for update
  using (is_admin()) with check (is_admin());

create policy "anyone may subscribe"
  on subscribers for insert
  with check (true);

create policy "subscribers readable by admin"
  on subscribers for select
  using (is_admin());

-- ----------------------------------------------------------------------------
-- Storage: public read on the product media bucket, admin write.
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('product-media', 'product-media', true)
on conflict (id) do nothing;

create policy "product media is public"
  on storage.objects for select
  using (bucket_id = 'product-media');

create policy "product media writable by admin"
  on storage.objects for insert
  with check (bucket_id = 'product-media' and is_admin());

create policy "product media updatable by admin"
  on storage.objects for update
  using (bucket_id = 'product-media' and is_admin());

create policy "product media deletable by admin"
  on storage.objects for delete
  using (bucket_id = 'product-media' and is_admin());
