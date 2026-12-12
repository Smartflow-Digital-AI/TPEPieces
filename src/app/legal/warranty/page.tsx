import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/shop/brand";

export const metadata: Metadata = {
  title: "Warranty Policy",
  description:
    "What the TPE Timepieces 12-month warranty covers, what it does not, and how to claim.",
};

export default function WarrantyPage() {
  return (
    <>
      <p className="updated">Draft — 9 December 2026</p>
      <h1 className="display mt-3 text-[clamp(2rem,4.5vw,3rem)]">
        Warranty
      </h1>

      <h2>What you get</h2>
      <p>
        Every watch carries a <strong>12-month warranty on the movement</strong>{" "}
        from the date of delivery, covering defects in materials and
        workmanship.
      </p>

      <h2>What it does not cover</h2>
      <ul>
        <li>Accidental damage, drops and knocks.</li>
        <li>
          Water damage, including through a crown that was not pushed or
          screwed in.
        </li>
        <li>
          Normal wear — scratches to the case or glass, and straps, which are
          consumable.
        </li>
        <li>Batteries after the first replacement.</li>
        <li>Any watch opened or serviced by someone else.</li>
      </ul>

      <h2>Your rights are wider than this warranty</h2>
      <p>
        Section 56 of the Consumer Protection Act gives you{" "}
        <strong>six months</strong> from delivery to return anything
        defective, unsafe or not fit for purpose — and the choice between a
        repair, a replacement or a refund is{" "}
        <strong>yours, not ours</strong>. Nothing in this warranty limits
        that.
      </p>

      <h2>Water resistance</h2>
      <p>
        A water resistance rating describes a watch when its seals are intact.
        Seals are rubber and they perish. A rating is not a promise for the
        life of the watch, and water damage is not a warranty claim. Where a
        product page does not state a water resistance rating, treat the watch
        as <strong>not water resistant</strong> and keep it dry.
      </p>

      <h2>Timekeeping</h2>
      <p>
        Quartz watches keep time closely. Mechanical watches drift by design,
        commonly by several seconds a day, and that is not a fault. If yours
        seems far out, contact us before assuming the worst — a mechanical
        watch that suddenly gains minutes a day is usually magnetised, which
        is a quick fix, not a defect.
      </p>

      <h2>How to claim</h2>
      <ul>
        <li>
          Email {BRAND.email} or call {BRAND.phone} with your order number and
          a description of the problem.
        </li>
        <li>Photographs or a short video help, where the fault is visible.</li>
        <li>We send an insured return waybill — do not post a watch yourself.</li>
        <li>
          We assess it, and repair, replace or refund depending on what is
          wrong and what you are entitled to.
        </li>
      </ul>

      <p>
        See also our{" "}
        <Link href="/legal/returns">returns and refunds policy</Link>.
      </p>
    </>
  );
}
