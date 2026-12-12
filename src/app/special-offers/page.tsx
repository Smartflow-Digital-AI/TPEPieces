import type { Metadata } from "next";
import Link from "next/link";
import { getProducts } from "@/lib/shop";
import { ProductGrid } from "@/components/shop/ProductCard";

export const metadata: Metadata = {
  title: "Special Offers",
  description:
    "Reduced watches and seasonal promotions at TPE Timepieces, while stocks last.",
};

export default async function SpecialOffersPage() {
  const all = await getProducts({ sort: "featured" });
  const offers = all.filter(
    (p) => p.compareAtCents && p.compareAtCents > p.priceCents,
  );

  return (
    <main className="page">
      <div className="shell pb-20">
        <header className="max-w-2xl py-10 md:py-14">
          <p className="eyebrow">Special offers</p>
          <h1 className="display mt-5 text-[clamp(2.3rem,6vw,3.8rem)]">
            Reduced, while stocks last
          </h1>
          <p className="lede mt-6">
            Promotional pricing on selected watches. When a piece sells out of
            an offer it comes off this page.
          </p>
        </header>

        {offers.length === 0 ? (
          <div className="border border-[var(--color-rule)] px-8 py-20 text-center">
            <p className="lede">No offers running at the moment.</p>
            <Link href="/shop" className="link-quiet mt-6 inline-block">
              Browse the collection
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between border-y border-[var(--color-rule)] py-4">
              <span className="micro">
                {offers.length} {offers.length === 1 ? "offer" : "offers"}
              </span>
              <span className="micro">Prices include VAT</span>
            </div>
            <ProductGrid products={offers} />
          </>
        )}
      </div>
    </main>
  );
}
