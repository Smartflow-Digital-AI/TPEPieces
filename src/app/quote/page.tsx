import type { Metadata } from "next";
import { QuoteForm } from "@/components/shop/QuoteForm";
import { BRAND } from "@/lib/shop/brand";

export const metadata: Metadata = {
  title: "Request a Quote",
  description:
    "Bulk and corporate watch orders — gifts, staff awards, events and resale. Request pricing from TPE Timepieces.",
};

export default function QuotePage() {
  return (
    <main className="page">
      <div className="shell pb-20">
        <header className="max-w-2xl py-10 md:py-14">
          <p className="eyebrow">Bulk orders</p>
          <h1 className="display mt-5 text-[clamp(2.3rem,6vw,3.8rem)]">
            Request a quote
          </h1>
          <p className="lede mt-6">
            Buying several watches for staff, a wedding party, a corporate
            gift or for resale? Tell us what you need and we will come back
            with pricing.
          </p>
        </header>

        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <QuoteForm />

          <aside className="space-y-8">
            <div className="border border-[var(--color-rule)] bg-[var(--color-bone)] p-7">
              <div className="micro">What to expect</div>
              <ul className="mt-5 space-y-3.5 text-[0.88rem] leading-relaxed text-[var(--color-slate)]">
                <li>
                  <strong className="font-semibold text-[var(--color-charcoal)]">
                    Within one working day
                  </strong>{" "}
                  — we confirm availability and send indicative pricing.
                </li>
                <li>
                  <strong className="font-semibold text-[var(--color-charcoal)]">
                    From ten units
                  </strong>{" "}
                  — quantity pricing starts to make a real difference.
                </li>
                <li>
                  <strong className="font-semibold text-[var(--color-charcoal)]">
                    Mixed orders welcome
                  </strong>{" "}
                  — different models in one quote is no problem.
                </li>
                <li>
                  <strong className="font-semibold text-[var(--color-charcoal)]">
                    Lead times
                  </strong>{" "}
                  — stock usually ships in days; larger runs may need ordering
                  in, and we will say so up front.
                </li>
              </ul>
            </div>

            <div>
              <div className="micro">Prefer to talk?</div>
              <p className="mt-3 text-[0.88rem] leading-relaxed text-[var(--color-slate)]">
                Call{" "}
                <a
                  href={`tel:${BRAND.phoneIntl}`}
                  className="underline hover:text-[var(--color-charcoal)]"
                >
                  {BRAND.phone}
                </a>{" "}
                during business hours, or email{" "}
                <a
                  href={`mailto:${BRAND.email}`}
                  className="break-all underline hover:text-[var(--color-charcoal)]"
                >
                  {BRAND.email}
                </a>
                .
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
