import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/shop/brand";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms and conditions of sale for TPE Timepieces, including orders, pricing, delivery and the cooling-off period.",
};

export default function TermsPage() {
  return (
    <>
      <p className="updated">Draft — 9 December 2026</p>
      <h1 className="display mt-3 text-[clamp(2rem,4.5vw,3rem)]">
        Terms &amp; conditions
      </h1>

      <h2>1. Who you are dealing with</h2>
      <p>
        This site is operated by {BRAND.legalName}, of {BRAND.address.suburb},{" "}
        {BRAND.address.city}, {BRAND.address.province},{" "}
        {BRAND.address.country}. You can reach us at {BRAND.email} or{" "}
        {BRAND.phone}.
      </p>
      <p>
        <strong>Before launch:</strong> the company registration number and
        year of establishment must be added here. Section 43 of the ECT Act
        requires a trading website to state them.
      </p>

      <h2>2. Prices</h2>
      <p>
        All prices are in South African Rand and include VAT where it applies.
        The price shown is what you pay, plus delivery where it applies.
      </p>
      <p>
        We may correct an obvious pricing error rather than fulfil it, as
        section 23(9) of the Consumer Protection Act permits. We will contact
        you and refund in full.
      </p>

      <h2>3. Orders</h2>
      <p>
        Placing an order is an offer to buy. The contract forms when we
        confirm the order, not when you click the button. We may decline an
        order where stock has run out, where payment cannot be verified, or
        where delivery falls outside the areas our couriers serve.
      </p>

      <h2>4. Product information</h2>
      <p>
        We publish a specification only once it has been verified with the
        supplier. Where a figure is still being confirmed, the product page
        says so. Photographs are of the actual model; colours can vary
        slightly between screens.
      </p>
      <p>
        Brand names and model names shown are the property of their
        respective owners and are used to describe the goods we sell.
      </p>

      <h2>5. Payment</h2>
      <p>
        See the <Link href="/legal/payment">payment policy</Link>. Goods
        remain our property until payment clears in full.
      </p>

      <h2>6. Delivery</h2>
      <p>
        See the <Link href="/legal/shipping">shipping and delivery policy</Link>
        . Risk passes to you on delivery.
      </p>

      <h2>7. Cooling-off period</h2>
      <p>
        Because you bought online without seeing the goods, section 44 of the
        Electronic Communications and Transactions Act gives you{" "}
        <strong>seven days from delivery</strong> to cancel without reason and
        without penalty. We refund within 30 days. You pay the cost of
        returning the goods.
      </p>

      <h2>8. Returns and warranty</h2>
      <p>
        See the <Link href="/legal/returns">returns policy</Link> and the{" "}
        <Link href="/legal/warranty">warranty policy</Link>. Your rights under
        section 56 of the Consumer Protection Act are in addition to, and not
        limited by, anything here.
      </p>

      <h2>9. Liability</h2>
      <p>
        We are liable for loss that follows directly and foreseeably from our
        breach. We are not liable for indirect or consequential loss. Nothing
        here excludes liability for death or personal injury caused by
        negligence, for fraud, or for anything else that cannot lawfully be
        excluded.
      </p>

      <h2>10. Disputes</h2>
      <p>
        Talk to us first — most things are settled with a phone call. If that
        fails you may refer the matter to the National Consumer Commission or
        the Consumer Goods and Services Ombud at no cost to you. These terms
        are governed by South African law.
      </p>
    </>
  );
}
