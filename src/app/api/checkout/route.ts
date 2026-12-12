import { NextResponse } from "next/server";
import {
  CheckoutError,
  DELIVERY_OPTIONS,
  PAYMENT_METHODS,
  nextOrderNumber,
  priceCart,
  saveOrder,
  validateAddress,
  type DeliveryId,
  type Order,
  type PaymentMethodId,
  type ShippingAddress,
} from "@/lib/shop/orders";
import { USING_SUPABASE } from "@/lib/shop/supabase";

/**
 * POST /api/checkout
 *
 * Takes a cart and a delivery address, prices the cart server-side, and
 * returns an order.
 *
 * What this route is NOT: a payment integration. In this build it marks the
 * order paid immediately so the customer journey can be walked end to end.
 * Before this goes live that has to become:
 *
 *   1. create the order as `pending`
 *   2. redirect to the gateway (PayFast / Yoco / Paystack) with the amount
 *   3. gateway notifies a webhook route, which verifies the signature and
 *      the source IP, then marks the order `paid`
 *   4. the customer returns to /order/<number>
 *
 * Step 3 is the one that matters. Marking an order paid on the customer's
 * return from the gateway — rather than on the gateway's own callback —
 * means anyone who can type the return URL gets a free watch.
 */

export const runtime = "nodejs";

interface Body {
  items?: { variantId: string; quantity: number }[];
  address?: Partial<ShippingAddress>;
  deliveryMethod?: DeliveryId;
  paymentMethod?: PaymentMethodId;
  notes?: string;
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 });
  }

  const deliveryMethod = body.deliveryMethod ?? "standard";
  const paymentMethod = body.paymentMethod ?? "eft";

  const delivery = DELIVERY_OPTIONS.find((d) => d.id === deliveryMethod);
  const payment = PAYMENT_METHODS.find((p) => p.id === paymentMethod);

  if (!delivery) {
    return NextResponse.json(
      { error: "Choose a delivery method." },
      { status: 400 },
    );
  }
  if (!payment) {
    return NextResponse.json(
      { error: "Choose a payment method." },
      { status: 400 },
    );
  }

  // Re-validate the address here even though the form already did. The form
  // is a convenience for the customer; this is the check that counts.
  const fieldErrors = validateAddress(body.address ?? {}, deliveryMethod);
  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { error: "Some details need fixing.", fieldErrors },
      { status: 400 },
    );
  }

  let priced;
  try {
    priced = priceCart(
      (body.items ?? []).map((i) => ({
        variantId: i.variantId,
        productSlug: "",
        quantity: i.quantity,
      })),
      deliveryMethod,
    );
  } catch (err) {
    if (err instanceof CheckoutError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    throw err;
  }

  const address = body.address as ShippingAddress;

  const order: Order = {
    orderNumber: nextOrderNumber(),
    placedAt: new Date().toISOString(),
    // See the note above: in a real build this stays "pending" until the
    // gateway's webhook confirms.
    status: "paid",
    email: address.email.trim(),
    items: priced.items,
    subtotalCents: priced.subtotalCents,
    shippingCents: priced.shippingCents,
    totalCents: priced.totalCents,
    vatCents: priced.vatCents,
    currency: "ZAR",
    deliveryMethod,
    deliveryLabel: delivery.label,
    paymentMethod,
    paymentLabel: payment.label,
    shippingAddress: address,
    notes: body.notes?.trim() || undefined,
  };

  if (USING_SUPABASE) {
    // Live path. create_order() is SECURITY DEFINER and revoked from anon,
    // so it needs the service role — which is why this runs in a route
    // handler and not in the browser.
    //
    //   const admin = supabaseAdmin();
    //   const row = await createOrderServerSide(admin, {
    //     email: order.email,
    //     shippingAddress: order.shippingAddress,
    //     items: order.items.map((i) => ({
    //       variant_id: i.variantId,
    //       quantity: i.quantity,
    //     })),
    //     shippingCents: order.shippingCents,
    //     paymentMethod: order.paymentMethod,
    //   });
    //
    // Left commented rather than half-wired: it must not run before a
    // gateway has actually confirmed payment.
    return NextResponse.json(
      {
        error:
          "Supabase checkout is not wired yet — connect a payment gateway " +
          "and call create_order() from its webhook.",
      },
      { status: 501 },
    );
  }

  saveOrder(order);

  return NextResponse.json({ order });
}
