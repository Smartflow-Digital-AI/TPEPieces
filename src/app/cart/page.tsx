"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/shop/cart";
import {
  amountToFreeShipping,
  formatPrice,
  freeShippingThreshold,
} from "@/lib/shop/format";
import { SHIPPING_COPY } from "@/lib/shop/brand";

/**
 * The full bag.
 *
 * Checkout is deliberately not wired up. The order has to be written
 * server-side through create_order() after a payment gateway confirms —
 * PayFast, Yoco or Peach for a South African merchant. Putting a working
 * button here that writes an order from the browser would be the single
 * worst thing in the codebase, so it says what it is instead.
 */
export default function CartPage() {
  const { lines, totals, ready, setQuantity, remove, clear } = useCart();
  const gap = amountToFreeShipping(totals.subtotalCents);

  return (
    <main className="shop-page">
      <div className="wrap pb-24">
        <header className="py-10 sm:py-14">
          <p className="eyebrow">Your bag</p>
          <h1 className="display mt-5 text-[clamp(2.4rem,6vw,4rem)] text-paper">
            {!ready
              ? " "
              : totals.itemCount === 0
                ? "Nothing in it yet."
                : `${totals.itemCount} ${totals.itemCount === 1 ? "watch" : "watches"}.`}
          </h1>
        </header>

        {!ready ? (
          <div className="h-48" aria-hidden />
        ) : lines.length === 0 ? (
          <div className="border border-line px-8 py-24 text-center">
            <p className="lede">
              When you add a watch it will wait for you here.
            </p>
            <Link
              href="/shop"
              className="btn mt-8"
              data-variant="solid"
            >
              Browse the collection
            </Link>
          </div>
        ) : (
          <div className="grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
            <section>
              <ul className="border-t border-line">
                {lines.map((line) => (
                  <li
                    key={line.variantId}
                    className="flex gap-5 border-b border-line py-7 sm:gap-7"
                  >
                    <Link
                      href={`/product/${line.product.slug}`}
                      className="relative h-32 w-28 shrink-0 overflow-hidden bg-ink-2 sm:h-40 sm:w-36"
                    >
                      {line.product.primaryImage && (
                        <Image
                          src={line.product.primaryImage}
                          alt={line.product.primaryImageAlt}
                          fill
                          sizes="144px"
                          className="object-cover"
                        />
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <Link
                            href={`/product/${line.product.slug}`}
                            className="display text-[1.4rem] leading-tight text-paper"
                          >
                            {line.product.name}
                          </Link>
                          {line.variantLabel && (
                            <p className="mt-1.5 text-[0.78rem] text-mute">
                              {line.variantLabel}
                            </p>
                          )}
                          <p className="micro mt-2">
                            {line.product.reference}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <div className="font-mono text-[0.92rem] text-paper">
                            {formatPrice(line.lineTotalCents)}
                          </div>
                          {line.quantity > 1 && (
                            <div className="mt-1 font-mono text-[0.72rem] text-mute">
                              {formatPrice(line.unitPriceCents)} each
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-auto flex items-center gap-4 pt-5">
                        <div className="qty">
                          <button
                            onClick={() =>
                              setQuantity(line.variantId, line.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span>{line.quantity}</span>
                          <button
                            onClick={() =>
                              setQuantity(line.variantId, line.quantity + 1)
                            }
                            disabled={line.quantity >= line.maxQuantity}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => remove(line.variantId)}
                          className="micro transition-colors hover:text-paper"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex justify-between">
                <Link href="/shop" className="link-quiet">
                  Continue browsing
                </Link>
                <button onClick={clear} className="micro hover:text-paper">
                  Empty bag
                </button>
              </div>
            </section>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="border border-line p-7">
                <div className="micro">Summary</div>

                {gap !== null && (
                  <p className="mt-5 border-l border-brass-dim pl-4 text-[0.78rem] leading-relaxed text-mute">
                    Spend {formatPrice(gap)} more for complimentary delivery.
                  </p>
                )}

                <dl className="mt-6 space-y-3 text-[0.86rem]">
                  <div className="flex justify-between">
                    <dt className="text-mute">Subtotal</dt>
                    <dd className="font-mono">
                      {formatPrice(totals.subtotalCents)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-mute">Delivery</dt>
                    <dd className="font-mono">
                      {totals.shippingCents === 0
                        ? "Complimentary"
                        : formatPrice(totals.shippingCents)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-line pt-4 text-[1rem]">
                    <dt>Total</dt>
                    <dd className="font-mono text-paper">
                      {formatPrice(totals.totalCents)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-3 text-[0.72rem] leading-relaxed text-mute/80">
                  Includes {formatPrice(totals.vatCents)} VAT at 15%. Free
                  delivery over {freeShippingThreshold()}.
                </p>

                <Link
                  href="/checkout"
                  className="btn mt-7 w-full"
                  data-variant="solid"
                >
                  Checkout
                </Link>

                <p className="mt-4 text-[0.72rem] leading-relaxed text-mute/80">
                  No payment gateway is connected in this build, so no money
                  moves. The order is priced server-side and the Supabase
                  path runs through{" "}
                  <code className="text-soft">create_order()</code>.
                </p>
              </div>

              <ul className="mt-7 space-y-2.5 text-[0.78rem] leading-relaxed text-mute">
                <li>{SHIPPING_COPY.lead}</li>
                <li>{SHIPPING_COPY.returns}</li>
                <li>{SHIPPING_COPY.warranty}</li>
              </ul>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
