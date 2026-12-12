"use client";

import Image from "next/image";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { formatPrice } from "@/lib/shop/format";
import { BRAND, SHIPPING_COPY } from "@/lib/shop/brand";
import type { Order } from "@/lib/shop/orders";

/**
 * Order confirmation.
 *
 * In dummy mode the order arrives via sessionStorage, written by the
 * checkout page immediately before navigating here. With a real backend
 * this becomes a server component that looks the order up by number and
 * checks it belongs to the signed-in customer — order numbers are
 * sequential and therefore guessable, so the lookup alone is not
 * authorisation.
 */
export default function OrderPage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  const { number } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(`tpe.order.${number}`);
      if (raw) setOrder(JSON.parse(raw) as Order);
      else setMissing(true);
    } catch {
      setMissing(true);
    }
  }, [number]);

  if (missing) {
    return (
      <main className="page">
        <div className="shell pb-24">
          <div className="mx-auto max-w-lg border border-rule px-8 py-20 text-center">
            <p className="eyebrow">Order {number}</p>
            <h1 className="display mt-5 text-[2.2rem] text-charcoal">
              We cannot show this one.
            </h1>
            <p className="lede mt-5">
              Order details are only held for this browser session in this
              build. If you have the confirmation email, everything is in
              there.
            </p>
            <Link href="/shop" className="btn mt-8">
              Back to the collection
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="page">
        <div className="shell pb-24">
          <div className="h-64" aria-hidden />
        </div>
      </main>
    );
  }

  const placed = new Date(order.placedAt).toLocaleString("en-ZA", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Africa/Johannesburg",
  });

  return (
    <main className="page">
      <div className="shell pb-24">
        <header className="max-w-2xl py-12 sm:py-16">
          <p className="eyebrow">Order confirmed</p>
          <h1 className="display mt-5 text-[clamp(2.4rem,6vw,4rem)] text-charcoal">
            Thank you.
          </h1>
          <p className="lede mt-6">
            Your order is <strong className="text-charcoal">{order.orderNumber}</strong>.
            A confirmation is on its way to{" "}
            <span className="text-charcoal">{order.email}</span>.
          </p>
        </header>

        <div className="grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          <section>
            <h2 className="micro">What you ordered</h2>

            <ul className="mt-6 border-t border-rule">
              {order.items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex gap-5 border-b border-rule py-6"
                >
                  <Link
                    href={`/product/${item.productSlug}`}
                    className="relative h-28 w-24 shrink-0 overflow-hidden bg-sand"
                  >
                    {item.image && (
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          href={`/product/${item.productSlug}`}
                          className="display text-[1.3rem] text-charcoal"
                        >
                          {item.productName}
                        </Link>
                        {item.variantLabel && (
                          <p className="mt-1.5 text-[0.78rem] text-slate">
                            {item.variantLabel}
                          </p>
                        )}
                        <p className="micro mt-2">
                          {item.productReference} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="shrink-0 price text-[0.9rem]">
                        {formatPrice(item.lineTotalCents)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-8 ml-auto max-w-xs space-y-2.5 text-[0.86rem]">
              <div className="flex justify-between">
                <dt className="text-slate">Subtotal</dt>
                <dd className="price">
                  {formatPrice(order.subtotalCents)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate">{order.deliveryLabel}</dt>
                <dd className="price">
                  {order.shippingCents === 0
                    ? "Complimentary"
                    : formatPrice(order.shippingCents)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-rule pt-3 text-[1rem]">
                <dt>Paid</dt>
                <dd className="price text-charcoal">
                  {formatPrice(order.totalCents)}
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-right text-[0.72rem] text-ash">
              Includes {formatPrice(order.vatCents)} VAT · {order.paymentLabel}
            </p>
          </section>

          <aside className="space-y-8">
            <div className="border border-rule p-5 sm:p-7">
              <div className="micro">Order details</div>
              <dl className="mt-5 space-y-4 text-[0.86rem]">
                <div>
                  <dt className="micro">Number</dt>
                  <dd className="mt-1.5 price text-charcoal">
                    {order.orderNumber}
                  </dd>
                </div>
                <div>
                  <dt className="micro">Placed</dt>
                  <dd className="mt-1.5 text-charcoal">{placed}</dd>
                </div>
                <div>
                  <dt className="micro">
                    {order.deliveryMethod === "collect"
                      ? "Collection"
                      : "Delivering to"}
                  </dt>
                  <dd className="mt-1.5 leading-relaxed text-charcoal">
                    {order.deliveryMethod === "collect" ? (
                      <>
                        {BRAND.address.suburb}
                        <br />
                        {BRAND.address.city}, {BRAND.address.province}
                        <br />
                        We will call to arrange a time.
                      </>
                    ) : (
                      <>
                        {order.shippingAddress.recipient}
                        <br />
                        {order.shippingAddress.line1}
                        {order.shippingAddress.line2 && (
                          <>
                            <br />
                            {order.shippingAddress.line2}
                          </>
                        )}
                        <br />
                        {[
                          order.shippingAddress.suburb,
                          order.shippingAddress.city,
                        ]
                          .filter(Boolean)
                          .join(", ")}{" "}
                        {order.shippingAddress.postalCode}
                        <br />
                        {order.shippingAddress.province}
                      </>
                    )}
                  </dd>
                </div>
              </dl>
            </div>

            <div>
              <div className="micro text-gold-dim">What happens next</div>
              <ol className="mt-4 space-y-3 text-[0.84rem] leading-relaxed text-slate">
                <li>
                  1. We check the watch over and pressure test it before it
                  leaves the bench.
                </li>
                <li>
                  2.{" "}
                  {order.deliveryMethod === "collect"
                    ? "We call you to arrange a collection time."
                    : "You get a tracking number by email and SMS."}
                </li>
                <li>3. {SHIPPING_COPY.lead}</li>
                <li>4. {SHIPPING_COPY.returns}</li>
              </ol>
            </div>

            <div className="border-t border-rule pt-7">
              <p className="text-[0.84rem] leading-relaxed text-slate">
                Anything at all, quote {order.orderNumber} and call{" "}
                <a
                  href={`tel:${BRAND.phone.replace(/\s/g, "")}`}
                  className="text-charcoal hover:text-charcoal"
                >
                  {BRAND.phone}
                </a>{" "}
                or email{" "}
                <a
                  href={`mailto:${BRAND.email}`}
                  className="text-charcoal hover:text-charcoal"
                >
                  {BRAND.email}
                </a>
                .
              </p>
            </div>

            <Link href="/shop" className="btn w-full">
              Continue browsing
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
