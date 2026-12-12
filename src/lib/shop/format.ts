import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  SHIPPING_FLAT_CENTS,
} from "./brand";
import type { CartTotals, ResolvedCartLine } from "./types";

/**
 * Money formatting and totals.
 *
 * South African convention is "R 1 234,56" — a space as the thousands
 * separator and a comma as the decimal mark. Intl with en-ZA produces exactly
 * that, but it uses a non-breaking space that can wrap badly in narrow
 * columns, so we normalise it to a regular thin space.
 */

/**
 * Money formatting.
 *
 * Built by hand rather than with Intl.NumberFormat.
 *
 * South African convention is "R 1 299,00" — space for thousands, comma for
 * decimals. Intl with en-ZA is supposed to produce that, but the grouping
 * separator it actually emits depends on the ICU data in the runtime, and
 * several browsers and Node builds drop it entirely, giving "R1299,00".
 * A price that silently loses its thousands separator on some customers'
 * devices is not a formatting nicety, so this does not depend on the
 * platform.
 */

function groupRands(rands: string): string {
  // Insert a thin space every three digits from the right.
  return rands.replace(/\B(?=(\d{3})+(?!\d))/g, "\u2009");
}

/** R 18 500,00 */
export function formatPrice(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const rands = Math.floor(abs / 100).toString();
  const decimals = (abs % 100).toString().padStart(2, "0");
  return `${negative ? "-" : ""}R\u2009${groupRands(rands)},${decimals}`;
}

/** R 18 500 — drops the cents when the amount is whole, for headings. */
export function formatPriceShort(cents: number): string {
  if (cents % 100 !== 0) return formatPrice(cents);
  const negative = cents < 0;
  const abs = Math.abs(Math.round(cents));
  return `${negative ? "-" : ""}R\u2009${groupRands((abs / 100).toString())}`;
}

export function vatPortion(grossCents: number): number {
  return Math.round((grossCents * 15) / 115);
}

export function shippingFor(subtotalCents: number): number {
  if (subtotalCents <= 0) return 0;
  return subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
    ? 0
    : SHIPPING_FLAT_CENTS;
}

export function cartTotals(lines: ResolvedCartLine[]): CartTotals {
  const subtotalCents = lines.reduce((sum, l) => sum + l.lineTotalCents, 0);
  const shippingCents = shippingFor(subtotalCents);
  const totalCents = subtotalCents + shippingCents;
  return {
    subtotalCents,
    shippingCents,
    totalCents,
    vatCents: vatPortion(totalCents),
    itemCount: lines.reduce((sum, l) => sum + l.quantity, 0),
  };
}

/** "R 2 500" — used in the free-delivery banner. */
export function freeShippingThreshold(): string {
  return formatPriceShort(FREE_SHIPPING_THRESHOLD_CENTS);
}

/** How much more to spend before delivery is free. Null once it is. */
export function amountToFreeShipping(subtotalCents: number): number | null {
  if (subtotalCents <= 0) return null;
  const gap = FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents;
  return gap > 0 ? gap : null;
}

export function stockLabel(stock: number): {
  text: string;
  tone: "in" | "low" | "out";
} {
  if (stock <= 0) return { text: "Sold out", tone: "out" };
  if (stock === 1) return { text: "One remaining", tone: "low" };
  if (stock <= 3) return { text: `Only ${stock} remaining`, tone: "low" };
  return { text: "In stock", tone: "in" };
}

export function variantLabel(
  finish: string | null,
  strap: string | null,
): string | null {
  return [finish, strap].filter(Boolean).join(" · ") || null;
}
