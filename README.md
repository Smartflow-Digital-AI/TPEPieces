# TPE Timepieces

Watch retail site for TPE Corporation (Pty) Ltd, Birchleigh, Kempton Park.

Built to the client's website development brief. **No WebGL** — the previous
build put a 3D watch on the homepage and it cost roughly 200 kB of JavaScript
and a visible stall before anything appeared. The homepage is now 112 kB and
paints in one go.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build && npm run start
npx tsc --noEmit
npm run lint
```

Node 18.18+ (built on Node 22).

## Routes

| Route | | JS |
|---|---|---|
| `/` | Home | 112 kB |
| `/shop` | All watches | 112 kB |
| `/shop/[category]` | Men's, Women's, Premium, Couples', Gift Sets | 112 kB |
| `/shop/[category]/[collection]` | Skeleton, Chronograph | 112 kB |
| `/product/[slug]` | Gallery, specs, Add to Cart / Buy Now / WhatsApp | 121 kB |
| `/search` | Product search | 112 kB |
| `/special-offers` | Reduced items | 112 kB |
| `/cart`, `/checkout`, `/order/[number]`, `/orders` | Purchase journey | 108–123 kB |
| `/wishlist` | Saved items | 120 kB |
| `/about`, `/contact`, `/faq`, `/testimonials`, `/quote` | | 106–155 kB |
| `/legal/*` | Terms, privacy, shipping, returns, warranty, payment | 103–106 kB |

Every product and collection page is prerendered as static HTML.

## Brief coverage

Everything in section 08 of the brief is built: Home, About, Online Shop,
Collections, Product pages, Cart, Checkout, Request a Quote, Contact, FAQ,
Testimonials, WhatsApp chat, social links, search and filters, Special
Offers, Returns and Warranty. Both "recommended" items — order tracking and
wishlist — are in. Google Maps is not, since it was optional and depends on
whether collection is offered from a published address.

## Before this goes live

These are blockers, not polish.

1. **Prices are invented.** Nothing in the brief set a price. Every
   `priceCents` in `src/lib/shop/dummy.ts` is a placeholder.
2. **Specifications.** The brief says do not publish unverified
   specifications, so anything unconfirmed is marked "To be confirmed" and
   renders as a note on the product page rather than a number. Fill them in
   as the supplier confirms them.
3. **Testimonials are placeholders.** `src/lib/shop/testimonials.ts`.
   Publishing invented reviews as genuine breaches section 41 of the
   Consumer Protection Act.
4. **Company details.** Registration number and year established are `null`
   in `src/lib/shop/brand.ts` — the brief marks both "to be provided".
   Section 43 of the ECT Act requires them on a trading site. Components
   omit the line until they exist rather than printing a placeholder.
5. **Policies are drafts.** Every policy page carries a review banner. Have
   an attorney check them.
6. **Photography.** Six of the client's images are in use. One supplied
   image was excluded — see below.
7. **No payment gateway.** Checkout marks orders paid immediately so the
   journey can be walked. See `src/app/api/checkout/route.ts` for what has
   to change.
8. **Social links** are `null` until the accounts exist; the footer hides
   them rather than linking nowhere.

## The excluded image

One supplied photograph shows a watch carrying **Hublot** branding. It is not
on the site and should not be listed.

Hublot is a registered trademark. Selling goods bearing a mark without
authorisation is an offence under the Counterfeit Goods Act 37 of 1997 —
which carries criminal liability, not just a takedown — and would also make
the brief's own "verified brand and model" requirement impossible to meet.
If the piece is genuine with provenance, that is a different conversation and
needs documentation first.

## Architecture

```
src/
  app/                    routes
  components/
    shop/                 ProductCard, BuyPanel, gallery, cart drawer, forms
    ui/                   Header, Footer, WhatsApp float, newsletter
  lib/shop/
    brand.ts              company constants from the brief
    dummy.ts              the catalogue  ← edit products here
    testimonials.ts       reviews        ← replace before launch
    types.ts              domain types
    queries.ts            data layer, in-memory
    supabase-queries.ts   data layer, Postgres — same signatures
    orders.ts             order model, validation, server-side repricing
    cart.tsx              cart state
    wishlist.tsx          wishlist state
    format.ts             ZAR money and VAT
supabase/                 schema, RLS, functions, seed
```

Product data goes through one module, `src/lib/shop`. Two adapters sit behind
it with identical signatures, so switching backends is one environment
variable: `NEXT_PUBLIC_DATA_SOURCE=supabase`. See `supabase/README.md`.

Money is integer cents in ZAR throughout. Formatting is done by hand rather
than with `Intl.NumberFormat`, because the en-ZA grouping separator depends
on the runtime's ICU data and several browsers drop it, turning R 1 299 into
R1299.

## Design

Palette and fonts are the brief's: black, champagne gold, white and charcoal;
Playfair Display for headings, Montserrat for body.

Two surfaces rather than one. Dark carries the brand moments — hero,
collection bands, header, footer. White carries the shop, where people
compare products and read specifications and black-on-white simply reads
faster. Gold is an accent only; large areas of it look like mustard.
