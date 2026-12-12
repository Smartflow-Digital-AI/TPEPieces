import type { Metadata } from "next";
import { BRAND } from "@/lib/shop/brand";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy",
  description:
    "How TPE Timepieces delivers: courier areas, costs, timeframes, tracking and collection.",
};

export default function ShippingPage() {
  return (
    <>
      <p className="updated">Draft — 9 December 2026</p>
      <h1 className="display mt-3 text-[clamp(2rem,4.5vw,3rem)]">
        Shipping &amp; delivery
      </h1>

      <h2>Where we deliver</h2>
      <p>
        Anywhere in South Africa, by courier. We do not currently ship
        outside the country.
      </p>

      <h2>Cost</h2>
      <ul>
        <li>Standard courier, nationwide: R 99</li>
        <li>Orders over R 1 500: free</li>
        <li>
          Collection from {BRAND.address.suburb}, {BRAND.address.city}: free,
          by arrangement
        </li>
      </ul>

      <h2>How long it takes</h2>
      <p>
        Orders placed before 12:00 on a working day are usually despatched the
        same day. Delivery then takes <strong>2 to 4 working days</strong> to
        most areas. Outlying and farm addresses can take longer, and we will
        tell you if yours is one.
      </p>
      <p>
        These are estimates, not guarantees. A courier delay is outside our
        control and is not a breach of contract, though you may cancel an
        order at any point before it is despatched.
      </p>

      <h2>Tracking</h2>
      <p>
        You get a tracking number by email and SMS once your parcel leaves
        us. If tracking has not moved for two working days, contact us and we
        will chase it.
      </p>

      <h2>Delivery addresses</h2>
      <p>
        We deliver to street addresses only — couriers cannot deliver to a
        post box. A business address with someone present during working
        hours is the most reliable option. Deliveries require a signature.
      </p>

      <h2>If nobody is there</h2>
      <p>
        The courier will attempt delivery, then contact you to arrange a
        second attempt. After a failed second attempt the parcel returns to
        us, and a redelivery is charged at the standard rate.
      </p>

      <h2>Risk and insurance</h2>
      <p>
        Parcels are insured in transit. Risk passes to you on delivery. If a
        parcel arrives damaged, note it with the courier and tell us the same
        day so we can claim.
      </p>

      <h2>Collection</h2>
      <p>
        Choose collection at checkout and we will call to arrange a time
        during business hours. Bring your order number and the ID of the
        person named on the order.
      </p>
    </>
  );
}
