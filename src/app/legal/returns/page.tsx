import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/shop/brand";

export const metadata: Metadata = {
  title: "Returns & Refunds Policy",
  description:
    "How to return a watch to TPE Timepieces, what we refund, and your rights under the Consumer Protection Act.",
};

export default function ReturnsPage() {
  return (
    <>
      <p className="updated">Draft — 9 December 2026</p>
      <h1 className="display mt-3 text-[clamp(2rem,4.5vw,3rem)]">
        Returns &amp; refunds
      </h1>

      <p>
        A watch is something you have to wear before you know. If it is not
        right, send it back.
      </p>

      <h2>Seven days, no reason needed</h2>
      <p>
        You have <strong>seven days from delivery</strong> to return an unworn
        watch in its original packaging with all documentation. This matches
        the cooling-off right in section 44 of the ECT Act and applies
        whatever your reason.
      </p>

      <h2>What &ldquo;unworn&rdquo; means</h2>
      <ul>
        <li>No marks on the case, glass, strap or buckle.</li>
        <li>Protective film still in place where it was fitted.</li>
        <li>Strap unsized, or removed links returned with it.</li>
        <li>Box, warranty card and any tools included.</li>
      </ul>
      <p>
        Trying a watch on is not wearing it. Wearing it to an event is. We are
        reasonable about where that line falls and will tell you before
        charging anything.
      </p>

      <h2>How to return</h2>
      <ul>
        <li>
          Email {BRAND.email} or call {BRAND.phone} with your order number.
        </li>
        <li>We send an insured return waybill, usually the same working day.</li>
        <li>Pack the watch in its box, inside an outer carton.</li>
        <li>The courier collects from your address.</li>
      </ul>
      <p>
        <strong>Do not post a watch.</strong> Use the insured waybill we send.
        An uninsured parcel that goes missing is not covered, by us or by
        anyone else.
      </p>

      <h2>Refunds</h2>
      <p>
        We inspect on arrival and refund within five working days of accepting
        the return, to the method you paid with. Delivery charges are refunded
        on faulty goods and on cancellations inside the seven-day window. For
        a change of mind after that, return shipping is R 99.
      </p>

      <h2>Faulty goods</h2>
      <p>
        Section 56 of the Consumer Protection Act gives you{" "}
        <strong>six months</strong> from delivery to return anything
        defective, unsafe or not fit for purpose — and the choice of a repair,
        a replacement or a refund is <strong>yours, not ours</strong>. We pay
        shipping both ways. See the{" "}
        <Link href="/legal/warranty">warranty policy</Link> for what counts as
        a fault.
      </p>

      <h2>What we cannot take back</h2>
      <ul>
        <li>Engraved or personalised watches.</li>
        <li>Straps that have been cut or sized.</li>
        <li>Anything damaged after delivery.</li>
      </ul>
      <p>None of these apply if the item was faulty when it reached you.</p>

      <h2>Gift returns</h2>
      <p>
        If you received a watch as a gift, we can exchange it or issue a
        credit without telling the person who bought it what it cost. Ask us.
      </p>
    </>
  );
}
