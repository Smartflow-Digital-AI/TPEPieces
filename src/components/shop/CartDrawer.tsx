"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/lib/shop/cart";
import {
  amountToFreeShipping,
  formatPrice,
  freeShippingThreshold,
} from "@/lib/shop/format";

/**
 * Slide-over bag.
 *
 * Mounted once in the layout rather than per page, so adding from a product
 * page and opening from the nav are the same component and the same state.
 */
export function CartDrawer() {
  const { lines, totals, isOpen, close, setQuantity, remove } = useCart();

  // Close on Escape, and stop the page behind from scrolling while open.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  if (!isOpen) return null;

  const gap = amountToFreeShipping(totals.subtotalCents);

  return (
    <>
      <div className="drawer-backdrop" onClick={close} aria-hidden />

      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
      >
        <header className="flex items-center justify-between border-b border-line px-6 py-5">
          <div className="micro">
            Bag {totals.itemCount > 0 && `· ${totals.itemCount}`}
          </div>
          <button onClick={close} className="ctl" aria-label="Close bag">
            Close
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
            <p className="lede">Your bag is empty.</p>
            <Link href="/shop" onClick={close} className="btn">
              Browse the collection
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {gap !== null && (
                <p className="mb-5 border border-line px-4 py-3 text-[0.78rem] leading-relaxed text-mute">
                  {formatPrice(gap)} more for complimentary delivery.
                </p>
              )}

              <ul className="space-y-6">
                {lines.map((line) => (
                  <li key={line.variantId} className="flex gap-4">
                    <Link
                      href={`/product/${line.product.slug}`}
                      onClick={close}
                      className="relative h-24 w-20 shrink-0 overflow-hidden bg-ink"
                    >
                      {line.product.primaryImage && (
                        <Image
                          src={line.product.primaryImage}
                          alt={line.product.primaryImageAlt}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          href={`/product/${line.product.slug}`}
                          onClick={close}
                          className="display text-[1.05rem] leading-tight text-paper"
                        >
                          {line.product.name}
                        </Link>
                        <span className="shrink-0 font-mono text-[0.8rem]">
                          {formatPrice(line.lineTotalCents)}
                        </span>
                      </div>

                      {line.variantLabel && (
                        <p className="mt-1 text-[0.74rem] text-mute">
                          {line.variantLabel}
                        </p>
                      )}

                      <div className="mt-3 flex items-center gap-3">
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
            </div>

            <footer className="border-t border-line px-6 py-5">
              <dl className="space-y-2 text-[0.82rem]">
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
                <div className="flex justify-between border-t border-line pt-3">
                  <dt>Total</dt>
                  <dd className="font-mono text-paper">
                    {formatPrice(totals.totalCents)}
                  </dd>
                </div>
              </dl>

              <p className="mt-2 text-[0.7rem] text-mute/80">
                Includes {formatPrice(totals.vatCents)} VAT. Free delivery over{" "}
                {freeShippingThreshold()}.
              </p>

              <Link
                href="/cart"
                onClick={close}
                className="btn mt-5 w-full"
                data-variant="solid"
              >
                Review bag
              </Link>
            </footer>
          </>
        )}
      </aside>
    </>
  );
}
