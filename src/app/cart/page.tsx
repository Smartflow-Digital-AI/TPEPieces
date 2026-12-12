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
    <main className="page">
      <div className="shell pb-24">
        <header className="py-10 sm:py-14">
          <p className="eyebrow">Your bag</p>
          <h1 className="display mt-5 text-[clamp(2.4rem,6vw,4rem)] text-charcoal">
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
          <div className="border border-rule px-6 py-16 text-center sm:px-8 sm:py-24">
            <p className="lede">
              When you add a watch it will wait for you here.
            </p>
            <Link
              href="/shop"
              className="btn mt-8"
              data-variant="dark"
            >
              Browse the collection
            </Link>
          </div>
        ) : (
          <div className="grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
            <section>
              <ul className="border-t border-rule">
                {lines.map((line) => (
                  <li
                    key={line.variantId}
                    className="flex gap-5 border-b border-rule py-7 sm:gap-7"
                  >
                    <Link
                      href={`/product/${line.product.slug}`}
                      className="relative h-32 w-28 shrink-0 overflow-hidden bg-sand sm:h-40 sm:w-36"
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
                            className="display text-[1.4rem] leading-tight text-charcoal"
                          >
                            {line.product.name}
                          </Link>
                          {line.variantLabel && (
                            <p className="mt-1.5 text-[0.78rem] text-slate">
                              {line.variantLabel}
                            </p>
                          )}
                          <p className="micro mt-2">
                            {line.product.reference}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <div className="price text-[0.92rem] text-charcoal">
                            {formatPrice(line.lineTotalCents)}
                          </div>
                          {line.quantity > 1 && (
                            <div className="mt-1 price text-[0.72rem] text-slate">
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
                          className="micro transition-colors hover:text-charcoal"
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
                <button onClick={clear} className="micro hover:text-charcoal">
                  Empty bag
                </button>
              </div>
            </section>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="border border-rule p-5 sm:p-7">
                <div className="micro">Summary</div>

                {gap !== null && (
                  <p className="mt-5 border-l border-gold pl-4 text-[0.78rem] leading-relaxed text-slate">
                    Spend {formatPrice(gap)} more for complimentary delivery.
                  </p>
                )}

                <dl className="mt-6 space-y-3 text-[0.86rem]">
                  <div className="flex justify-between">
                    <dt className="text-slate">Subtotal</dt>
                    <dd className="price">
                      {formatPrice(totals.subtotalCents)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate">Delivery</dt>
                    <dd className="price">
                      {totals.shippingCents === 0
                        ? "Complimentary"
                        : formatPrice(totals.shippingCents)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-rule pt-4 text-[1rem]">
                    <dt>Total</dt>
                    <dd className="price text-charcoal">
                      {formatPrice(totals.totalCents)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-3 text-[0.72rem] leading-relaxed text-ash">
                  Includes {formatPrice(totals.vatCents)} VAT at 15%. Free
                  delivery over {freeShippingThreshold()}.
                </p>

                <Link
                  href="/checkout"
                  className="btn mt-7 w-full"
                  data-variant="dark"
                >
                  Checkout
                </Link>

                <p className="mt-4 text-[0.72rem] leading-relaxed text-ash">
                  No payment gateway is connected in this build, so no money
                  moves. The order is priced server-side and the Supabase
                  path runs through{" "}
                  <code className="text-charcoal">create_order()</code>.
                </p>
              </div>

              <ul className="mt-7 space-y-2.5 text-[0.78rem] leading-relaxed text-slate">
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
