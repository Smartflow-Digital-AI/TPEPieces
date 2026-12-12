# Supabase

Four files. Run them in order.

| File                           | What it does                                                  |
| ------------------------------ | ------------------------------------------------------------- |
| `migrations/0001_schema.sql`   | Tables, enums, indexes, `updated_at` triggers                  |
| `migrations/0002_rls.sql`      | Row Level Security, the `product-media` storage bucket         |
| `migrations/0003_functions.sql`| VAT helper, order numbers, `create_order()`, catalogue view    |
| `seed.sql`                     | The ten watches — generated from `src/lib/shop/dummy.ts`       |

## Going live

```bash
# 1. Link and push the schema
supabase link --project-ref <your-ref>
supabase db push

# 2. Seed
psql "$DATABASE_URL" -f supabase/seed.sql
#    or paste seed.sql into the SQL editor

# 3. Upload the photography to the product-media bucket, at the bucket root.
#    seed.sql stores bare filenames, so public/products/meridian-01-2.jpg
#    becomes meridian-01-2.jpg in the bucket.

# 4. Point the app at it
cp .env.example .env.local   # fill in the three keys
# then set NEXT_PUBLIC_DATA_SOURCE=supabase
```

Nothing in the application changes. `src/lib/shop/index.ts` picks
`supabase-queries.ts` over `queries.ts` on that one variable, and both
return identical shapes.

## Things worth knowing before you change any of it

**Money is integer cents.** `price_cents = 2450000` is R 24 500,00. There is
no floating-point rand anywhere, and adding one is how an order ends up
totalling R 4 499,999999997.

**Prices include VAT**, because South African consumer law requires the
displayed price to be what the customer pays. The VAT portion is therefore
`gross × 15/115`, not `gross × 15%` — see `vat_portion_cents()`. Confusing
those two understates every invoice by about 13%.

**The anon key can read the published catalogue and nothing else.** It can
insert an enquiry or a newsletter signup; it cannot read them back, or it
would be able to enumerate every message and address the form has collected.

**Orders are never written from the browser.** `create_order()` is
`SECURITY DEFINER` and revoked from `anon` and `authenticated`. Call it from
a server route with the service role, after the payment gateway confirms.
It prices every line from the database rather than from the request body — a
client that sends its own prices sets its own prices — and decrements stock
under `FOR UPDATE`, so two people buying the last watch cannot both succeed.

**`is_admin()` reads `app_metadata`, not `user_metadata`.** The first is
writable only with the service role; the second is writable by the user.
That distinction is the entire admin boundary, so don't switch it.

**`catalogue_products` is `security_invoker`.** A view normally runs with its
creator's rights, which would quietly bypass every policy above it.

## Regenerating the seed

`seed.sql` is derived from the dummy catalogue so the two can never drift:

```bash
node scripts/gen-seed.js > supabase/seed.sql
```

## Still to build

- A checkout route that takes payment (PayFast, Yoco or Peach for ZAR) and
  then calls `create_order()`.
- An admin surface for products and orders, or use the Supabase dashboard.
- Order confirmation email.
