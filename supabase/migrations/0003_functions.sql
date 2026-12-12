-- ============================================================================
-- Functions, triggers and the checkout RPC.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- VAT. South African standard rate is 15%, and displayed prices are
-- VAT-inclusive, so the VAT portion is gross * 15/115 — not gross * 0.15.
-- ----------------------------------------------------------------------------

create or replace function vat_portion_cents(gross_cents integer)
returns integer
language sql
immutable
as $$
  select round(gross_cents * 15.0 / 115.0)::integer;
$$;

-- ----------------------------------------------------------------------------
-- Order numbers: TPE-26-0001. Readable on a bank statement, sortable, and it
-- does not leak the day's volume the way a raw sequence does.
-- ----------------------------------------------------------------------------

create sequence if not exists order_number_seq start 1;

create or replace function next_order_number()
returns text
language sql
volatile
as $$
  select 'TPE-'
      || to_char(now() at time zone 'Africa/Johannesburg', 'YY')
      || '-'
      || lpad(nextval('order_number_seq')::text, 4, '0');
$$;

-- ----------------------------------------------------------------------------
-- Mirror a new auth user into customers.
-- ----------------------------------------------------------------------------

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.customers (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ----------------------------------------------------------------------------
-- Single-default enforcement: setting a new default address clears the old one.
-- The partial unique index would otherwise just reject the second insert.
-- ----------------------------------------------------------------------------

create or replace function clear_other_default_addresses()
returns trigger
language plpgsql
as $$
begin
  if new.is_default then
    update addresses
       set is_default = false
     where customer_id = new.customer_id
       and id <> new.id
       and is_default;
  end if;
  return new;
end;
$$;

create trigger addresses_single_default
  before insert or update on addresses
  for each row execute function clear_other_default_addresses();

-- Same idea for the primary product image.
create or replace function clear_other_primary_images()
returns trigger
language plpgsql
as $$
begin
  if new.is_primary then
    update product_images
       set is_primary = false
     where product_id = new.product_id
       and id <> new.id
       and is_primary;
  end if;
  return new;
end;
$$;

create trigger product_images_single_primary
  before insert or update on product_images
  for each row execute function clear_other_primary_images();

-- ----------------------------------------------------------------------------
-- Checkout.
--
-- SECURITY DEFINER so it can write orders that RLS forbids the client to
-- write. It is the only sanctioned path from a cart to an order, and it
-- prices every line from the database rather than trusting the payload —
-- a client that sends its own prices sets its own prices.
--
-- Stock is decremented under FOR UPDATE, so two people buying the last watch
-- at the same moment cannot both succeed.
--
-- Call it from a server route AFTER the payment gateway confirms, never
-- directly from the browser.
-- ----------------------------------------------------------------------------

create or replace function create_order(
  p_email            text,
  p_shipping_address jsonb,
  p_items            jsonb,     -- [{ "variant_id": uuid, "quantity": int }]
  p_customer_id      uuid default null,
  p_shipping_cents   integer default 0,
  p_payment_reference text default null,
  p_payment_method   text default null,
  p_notes            text default null
)
returns orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order        orders;
  v_item         jsonb;
  v_variant      product_variants;
  v_product      products;
  v_qty          integer;
  v_unit         integer;
  v_subtotal     integer := 0;
  v_total        integer;
  v_image        text;
  v_label        text;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'Cannot create an order with no items';
  end if;

  insert into orders (
    order_number, customer_id, email, status,
    subtotal_cents, shipping_cents, total_cents, vat_cents,
    shipping_address, payment_reference, payment_method, notes
  )
  values (
    next_order_number(), p_customer_id, p_email, 'pending',
    0, p_shipping_cents, 0, 0,
    p_shipping_address, p_payment_reference, p_payment_method, p_notes
  )
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'quantity')::integer;

    if v_qty is null or v_qty < 1 then
      raise exception 'Invalid quantity for variant %', v_item ->> 'variant_id';
    end if;

    -- Lock the variant row so concurrent checkouts serialise here.
    select * into v_variant
      from product_variants
     where id = (v_item ->> 'variant_id')::uuid
       and active
       for update;

    if not found then
      raise exception 'Variant % is unavailable', v_item ->> 'variant_id';
    end if;

    if v_variant.stock < v_qty then
      raise exception 'Only % left of SKU %', v_variant.stock, v_variant.sku;
    end if;

    select * into v_product
      from products
     where id = v_variant.product_id
       and status = 'published';

    if not found then
      raise exception 'Product for SKU % is not published', v_variant.sku;
    end if;

    -- Price comes from the database, never from the caller.
    v_unit := v_product.price_cents + v_variant.price_delta_cents;

    select storage_path into v_image
      from product_images
     where product_id = v_product.id
     order by is_primary desc, position asc
     limit 1;

    v_label := nullif(
      trim(both ' / ' from
        coalesce(v_variant.finish, '') || ' / ' || coalesce(v_variant.strap, '')
      ), ''
    );

    insert into order_items (
      order_id, variant_id, product_id,
      product_name, product_reference, variant_label, image_path,
      unit_price_cents, quantity, line_total_cents
    )
    values (
      v_order.id, v_variant.id, v_product.id,
      v_product.name, v_product.reference, v_label, v_image,
      v_unit, v_qty, v_unit * v_qty
    );

    update product_variants
       set stock = stock - v_qty
     where id = v_variant.id;

    v_subtotal := v_subtotal + (v_unit * v_qty);
  end loop;

  v_total := v_subtotal + p_shipping_cents;

  update orders
     set subtotal_cents = v_subtotal,
         total_cents    = v_total,
         vat_cents      = vat_portion_cents(v_total),
         placed_at      = now()
   where id = v_order.id
   returning * into v_order;

  return v_order;
end;
$$;

revoke all on function create_order from anon, authenticated;

-- ----------------------------------------------------------------------------
-- Restock on cancel or refund.
-- ----------------------------------------------------------------------------

create or replace function restock_cancelled_order()
returns trigger
language plpgsql
as $$
begin
  if new.status in ('cancelled', 'refunded')
     and old.status not in ('cancelled', 'refunded') then
    update product_variants v
       set stock = v.stock + i.quantity
      from order_items i
     where i.order_id = new.id
       and i.variant_id = v.id;
  end if;
  return new;
end;
$$;

create trigger orders_restock
  after update on orders
  for each row execute function restock_cancelled_order();

-- ----------------------------------------------------------------------------
-- Catalogue read model.
--
-- The grid needs product + primary image + price range + stock in one trip.
-- Doing it as a view keeps that join out of the application.
-- ----------------------------------------------------------------------------

create or replace view catalogue_products as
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
  c.slug as collection_slug,
  c.name as collection_name,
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
left join collections c on c.id = p.collection_id
where p.status = 'published';

-- A view is owned by its creator and runs with their rights, which would
-- bypass the RLS above. security_invoker makes it respect the caller's.
alter view catalogue_products set (security_invoker = on);
