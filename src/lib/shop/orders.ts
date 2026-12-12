import { SHIPPING_FLAT_CENTS } from "./brand";
import { PRODUCTS } from "./dummy";
import { shippingFor, vatPortion } from "./format";
import type { CartLine } from "./types";

/**
 * Orders.
 *
 * The important rule, and the reason this file exists at all: an order is
 * priced here, on the server, from the catalogue. The browser sends variant
 * ids and quantities. It never sends prices, and if it did they would be
 * ignored — a client that can set its own prices sets its own prices.
 *
 * In dummy mode orders live in a module-level Map, which is good enough for
 * a demo and disappears on restart. In Supabase mode the same validated
 * payload goes to create_order(), which does the identical repricing inside
 * a transaction with a row lock on stock.
 */

export const PROVINCES = [
  "Eastern Cape",
  "Free State",
  "Gauteng",
  "KwaZulu-Natal",
  "Limpopo",
  "Mpumalanga",
  "Northern Cape",
  "North West",
  "Western Cape",
] as const;

export type Province = (typeof PROVINCES)[number];

export const DELIVERY_OPTIONS = [
  {
    id: "standard",
    label: "Standard courier",
    detail: "2–4 working days, insured, signature required",
    // The same flat rate the cart quotes — one number, so the bag and the
    // checkout can never disagree about what delivery costs.
    cents: SHIPPING_FLAT_CENTS,
  },
  {
    id: "express",
    label: "Express courier",
    detail: "Next working day to main centres, insured",
    cents: 29_000,
  },
  {
    id: "collect",
    label: "Collect from the workshop",
    detail: "Sandton, weekdays 09:00–17:00. We will call to arrange.",
    cents: 0,
  },
] as const;

export type DeliveryId = (typeof DELIVERY_OPTIONS)[number]["id"];

export const PAYMENT_METHODS = [
  {
    id: "eft",
    label: "Instant EFT",
    detail: "Pay directly from your bank. Cleared immediately.",
  },
  {
    id: "capitec",
    label: "Capitec Pay",
    detail: "Approve the payment in your Capitec app.",
  },
  {
    id: "card",
    label: "Credit or cheque card",
    detail: "Visa, Mastercard and Amex.",
  },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]["id"];

export interface ShippingAddress {
  recipient: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string;
  suburb?: string;
  city: string;
  province: Province;
  postalCode: string;
}

export interface OrderItem {
  variantId: string;
  productSlug: string;
  productName: string;
  productReference: string;
  variantLabel: string | null;
  image: string | null;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
}

export interface Order {
  orderNumber: string;
  placedAt: string;
  status: "pending" | "paid";
  email: string;
  items: OrderItem[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  vatCents: number;
  currency: "ZAR";
  deliveryMethod: DeliveryId;
  deliveryLabel: string;
  paymentMethod: PaymentMethodId;
  paymentLabel: string;
  shippingAddress: ShippingAddress;
  notes?: string;
}

/* ------------------------------------------------------------------ *
 * Order numbers — TPE-26-0001. Readable on a bank statement and
 * sortable. Matches next_order_number() in 0003_functions.sql.
 * ------------------------------------------------------------------ */

let counter = 0;

export function nextOrderNumber(): string {
  counter += 1;
  const yy = new Date()
    .toLocaleDateString("en-ZA", {
      year: "2-digit",
      timeZone: "Africa/Johannesburg",
    })
    .slice(-2);
  return `TPE-${yy}-${String(counter).padStart(4, "0")}`;
}

/* ------------------------------------------------------------------ *
 * Validation
 * ------------------------------------------------------------------ */

export type FieldErrors = Partial<Record<keyof ShippingAddress, string>>;

export function validateAddress(
  a: Partial<ShippingAddress>,
  deliveryMethod: DeliveryId,
): FieldErrors {
  const e: FieldErrors = {};

  if (!a.recipient?.trim()) e.recipient = "Required.";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a.email?.trim() ?? "")) {
    e.email = "We need a valid email for the order confirmation.";
  }
  // Accept 0XX…, +27…, and spaces or dashes in between.
  const phone = (a.phone ?? "").replace(/[\s-]/g, "");
  if (!/^(\+27|0)[1-8][0-9]{8}$/.test(phone)) {
    e.phone = "A South African number, e.g. 082 000 0000.";
  }

  // Collection needs no address — asking for one just to discard it is
  // friction for the customer and a validation trap for us.
  if (deliveryMethod !== "collect") {
    if (!a.line1?.trim()) e.line1 = "Required.";
    if (!a.city?.trim()) e.city = "Required.";
    if (!a.province) e.province = "Required.";
    if (!/^\d{4}$/.test(a.postalCode?.trim() ?? "")) {
      e.postalCode = "Four digits.";
    }
  }

  return e;
}

/* ------------------------------------------------------------------ *
 * Pricing — the server's view of the cart.
 * ------------------------------------------------------------------ */

export interface PricedCart {
  items: OrderItem[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  vatCents: number;
}

export class CheckoutError extends Error {}

/**
 * Reprice a cart against the catalogue and check stock.
 *
 * Throws rather than returning a result union: every caller is a route
 * handler that turns a failure into a 400 with the message, so a union
 * would just be rethrown by hand at each site.
 */
export function priceCart(
  lines: CartLine[],
  deliveryMethod: DeliveryId,
): PricedCart {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new CheckoutError("Your bag is empty.");
  }

  const items: OrderItem[] = [];

  for (const line of lines) {
    const quantity = Number(line.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      throw new CheckoutError("Invalid quantity.");
    }

    const product = PRODUCTS.find((p) =>
      p.variants.some((v) => v.id === line.variantId),
    );
    const variant = product?.variants.find((v) => v.id === line.variantId);

    if (!product || !variant || !variant.active) {
      throw new CheckoutError("One of those watches is no longer available.");
    }
    if (variant.stock < quantity) {
      throw new CheckoutError(
        variant.stock === 0
          ? `${product.name} has just sold out.`
          : `Only ${variant.stock} of ${product.name} left.`,
      );
    }

    const unitPriceCents = product.priceCents + variant.priceDeltaCents;
    const primary =
      product.images.find((i) => i.isPrimary) ?? product.images[0] ?? null;

    items.push({
      variantId: variant.id,
      productSlug: product.slug,
      productName: product.name,
      productReference: product.reference,
      variantLabel:
        [variant.finish, variant.strap].filter(Boolean).join(" · ") || null,
      image: primary?.src ?? null,
      unitPriceCents,
      quantity,
      lineTotalCents: unitPriceCents * quantity,
    });
  }

  const subtotalCents = items.reduce((s, i) => s + i.lineTotalCents, 0);

  // Collection is free; otherwise the chosen courier rate, unless the order
  // qualifies for complimentary delivery.
  const option = DELIVERY_OPTIONS.find((d) => d.id === deliveryMethod);
  if (!option) throw new CheckoutError("Choose a delivery method.");

  const shippingCents =
    option.id === "collect"
      ? 0
      : shippingFor(subtotalCents) === 0
        ? 0
        : option.cents;

  const totalCents = subtotalCents + shippingCents;

  return {
    items,
    subtotalCents,
    shippingCents,
    totalCents,
    vatCents: vatPortion(totalCents),
  };
}

/* ------------------------------------------------------------------ *
 * Dummy store.
 *
 * Module-level, so it survives between requests in a single running
 * process and vanishes on restart. Fine for a demo; replaced wholesale by
 * the orders table when the backend goes live.
 * ------------------------------------------------------------------ */

const store = new Map<string, Order>();

export function saveOrder(order: Order): void {
  store.set(order.orderNumber, order);
}

export function findOrder(orderNumber: string): Order | null {
  return store.get(orderNumber) ?? null;
}
