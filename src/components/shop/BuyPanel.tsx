"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/shop/cart";
import { useWishlist } from "@/lib/shop/wishlist";
import {
  formatPrice,
  formatPriceShort,
  stockLabel,
  variantLabel,
} from "@/lib/shop/format";
import { BRAND, SHIPPING_COPY, whatsappLink } from "@/lib/shop/brand";
import type { Product } from "@/lib/shop/types";

/**
 * Variant selection, quantity, and the three buttons the brief asks for:
 * Add to Cart, Buy Now and WhatsApp enquiry.
 *
 * Price is recomputed from the selected variant rather than read from a
 * prop, because a variant can carry a price delta — showing the base price
 * next to a selected upgrade is how you get a chargeback.
 */
export function BuyPanel({ product }: { product: Product }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const router = useRouter();

  const available = product.variants.filter((v) => v.active);
  const [variantId, setVariantId] = useState(
    available.find((v) => v.stock > 0)?.id ?? available[0]?.id ?? "",
  );
  const [qty, setQty] = useState(1);

  const variant = available.find((v) => v.id === variantId) ?? available[0];

  if (!variant) {
    return (
      <div>
        <p className="lede">This watch is currently unavailable.</p>
        <a
          href={whatsappLink(
            `Good day ${BRAND.name}, do you have the ${product.name} (${product.reference}) coming back in stock?`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="btn mt-6 w-full"
          data-variant="whatsapp"
        >
          Ask about availability
        </a>
      </div>
    );
  }

  const unitPrice = product.priceCents + variant.priceDeltaCents;
  const stock = stockLabel(variant.stock);
  const soldOut = variant.stock <= 0;
  const onSale =
    product.compareAtCents !== null &&
    product.compareAtCents > product.priceCents;

  const enquiry = whatsappLink(
    `Good day ${BRAND.name}, I would like to enquire about the ${product.name} (${product.reference}) — ${formatPriceShort(unitPrice)}.`,
  );

  function choose(id: string) {
    setVariantId(id);
    const next = available.find((v) => v.id === id);
    // A quantity carried over from a deeper-stocked variant would exceed
    // what this one has.
    if (next) setQty((q) => Math.min(Math.max(1, q), Math.max(1, next.stock)));
  }

  function buyNow() {
    add(variant.id, product.slug, qty);
    router.push("/checkout");
  }

  return (
    <div>
      <div className="flex items-baseline gap-3">
        <div className="price display text-[2rem]">
          {formatPriceShort(unitPrice)}
        </div>
        {onSale && variant.priceDeltaCents === 0 && (
          <div className="price text-[0.95rem] text-[var(--color-ash)] line-through">
            {formatPriceShort(product.compareAtCents!)}
          </div>
        )}
      </div>
      <p className="mt-1 text-[0.75rem] text-[var(--color-ash)]">
        {formatPrice(unitPrice)} · VAT included where applicable
      </p>

      {available.length > 1 && (
        <fieldset className="mt-8">
          <legend className="micro">Options</legend>
          <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
            {available.map((v) => (
              <button
                key={v.id}
                className="pill"
                data-on={v.id === variantId}
                disabled={v.stock <= 0}
                onClick={() => choose(v.id)}
              >
                <span className="block">
                  {variantLabel(v.finish, v.strap) ?? v.sku}
                </span>
                {v.priceDeltaCents > 0 && (
                  <span className="mt-1 block text-[0.58rem] normal-case tracking-normal opacity-70">
                    +{formatPriceShort(v.priceDeltaCents)}
                  </span>
                )}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-7 flex flex-wrap items-center gap-5">
        <span className="stock" data-tone={stock.tone}>
          {stock.text}
        </span>
        <span className="micro">{variant.sku}</span>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <div className="qty">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1 || soldOut}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span>{qty}</span>
          <button
            onClick={() => setQty((q) => Math.min(variant.stock, q + 1))}
            disabled={qty >= variant.stock || soldOut}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>

        <button
          onClick={() => toggle(product.slug)}
          className="btn flex-1"
          data-size="sm"
          aria-pressed={has(product.slug)}
        >
          {has(product.slug) ? "♥ Saved" : "♡ Wishlist"}
        </button>
      </div>

      <div className="mt-4 grid gap-2.5">
        <button
          className="btn"
          data-variant="dark"
          disabled={soldOut}
          onClick={() => add(variant.id, product.slug, qty)}
        >
          {soldOut ? "Sold out" : "Add to cart"}
        </button>

        <button
          className="btn"
          data-variant="gold"
          disabled={soldOut}
          onClick={buyNow}
        >
          Buy now
        </button>

        <a
          href={enquiry}
          target="_blank"
          rel="noopener noreferrer"
          className="btn"
          data-variant="whatsapp"
        >
          Enquire on WhatsApp
        </a>
      </div>

      <ul className="mt-9 space-y-2 border-t border-[var(--color-rule)] pt-7 text-[0.82rem] leading-relaxed text-[var(--color-slate)]">
        <li>{SHIPPING_COPY.free}</li>
        <li>{SHIPPING_COPY.lead}</li>
        <li>{SHIPPING_COPY.collection}</li>
        <li>{SHIPPING_COPY.returns}</li>
        <li>{SHIPPING_COPY.warranty}</li>
      </ul>

      <p className="mt-6 text-[0.75rem] leading-relaxed text-[var(--color-ash)]">
        Questions about sizing, stock or delivery?{" "}
        <Link href="/contact" className="underline hover:text-[var(--color-charcoal)]">
          Contact us
        </Link>{" "}
        or call{" "}
        <a
          href={`tel:${BRAND.phoneIntl}`}
          className="underline hover:text-[var(--color-charcoal)]"
        >
          {BRAND.phone}
        </a>
        .
      </p>
    </div>
  );
}
