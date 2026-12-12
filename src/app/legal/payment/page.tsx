import type { Metadata } from "next";
import { BRAND, PAYMENT_METHODS_COPY } from "@/lib/shop/brand";

export const metadata: Metadata = {
  title: "Payment Policy",
  description:
    "Accepted payment methods, pricing, VAT and security at TPE Timepieces.",
};

export default function PaymentPage() {
  return (
    <>
      <p className="updated">Draft — 9 December 2026</p>
      <h1 className="display mt-3 text-[clamp(2rem,4.5vw,3rem)]">
        Payment
      </h1>

      <h2>What we accept</h2>
      <ul>
        {PAYMENT_METHODS_COPY.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
      <p>
        Some of these are still being set up. The checkout shows only the
        methods that are live, so what you see there is what you can use.
      </p>

      <h2>Prices and currency</h2>
      <p>
        All prices are in South African Rand. The price shown is what you pay,
        with VAT included where it applies. Delivery is added at checkout
        unless your order qualifies for free delivery.
      </p>

      <h2>Pricing errors</h2>
      <p>
        We reserve the right to correct an obvious error. A watch listed at
        R 120 rather than R 1 200 is not an offer — section 23(9) of the
        Consumer Protection Act allows a supplier to correct an inadvertent
        and obvious mispricing. We will contact you and refund in full rather
        than ship at an error price.
      </p>

      <h2>Security</h2>
      <p>
        Card payments are handled by the payment gateway. We never see or
        store your card number or CVV — we receive a payment reference and a
        result, and nothing else.
      </p>

      <h2>EFT payments</h2>
      <p>
        If you pay by manual EFT, use your order number as the reference and
        send proof of payment to {BRAND.email}. Goods are despatched once
        funds reflect, which usually takes one to two working days.
      </p>

      <h2>Ownership</h2>
      <p>
        Goods remain the property of {BRAND.legalName} until payment has
        cleared in full.
      </p>

      <h2>Refunds</h2>
      <p>
        Refunds go back to the method you paid with. Card refunds take three
        to five working days to reflect, depending on your bank; EFT refunds
        are usually quicker.
      </p>
    </>
  );
}
