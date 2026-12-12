"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWishlist } from "@/lib/shop/wishlist";
import { getProducts } from "@/lib/shop/queries";
import { ProductCard } from "@/components/shop/ProductCard";
import type { ProductSummary } from "@/lib/shop/types";

export default function WishlistPage() {
  const { slugs, ready, clear } = useWishlist();
  const [all, setAll] = useState<ProductSummary[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    getProducts({}).then((rows) => {
      if (!cancelled) setAll(rows);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const saved = all?.filter((p) => slugs.includes(p.slug)) ?? [];
  const loading = !ready || all === null;

  return (
    <main className="page">
      <div className="shell pb-20">
        <header className="max-w-2xl py-10 md:py-14">
          <p className="eyebrow">Wishlist</p>
          <h1 className="display mt-5 text-[clamp(2.3rem,6vw,3.8rem)]">
            Saved for later
          </h1>
          <p className="lede mt-6">
            Kept in this browser. Clearing your site data clears the list.
          </p>
        </header>

        {loading ? (
          <div className="h-48" aria-hidden />
        ) : saved.length === 0 ? (
          <div className="border border-[var(--color-rule)] px-8 py-20 text-center">
            <p className="lede">Nothing saved yet.</p>
            <p className="mt-2 text-[0.85rem] text-[var(--color-ash)]">
              Tap the heart on any watch to keep it here.
            </p>
            <Link href="/shop" className="btn mt-8" data-variant="dark">
              Browse the collection
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between border-y border-[var(--color-rule)] py-4">
              <span className="micro">
                {saved.length} {saved.length === 1 ? "watch" : "watches"}
              </span>
              <button onClick={clear} className="micro hover:text-[var(--color-charcoal)]">
                Clear list
              </button>
            </div>
            <div className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
              {saved.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
