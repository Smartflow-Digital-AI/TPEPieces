import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCategories, getProducts } from "@/lib/shop";
import { ProductGrid } from "@/components/shop/ProductCard";
import { BRAND } from "@/lib/shop/brand";

export const metadata: Metadata = {
  title: "Online Shop",
  description:
    "Every watch in the TPE Timepieces collection — men's, women's, premium, couples' and gift sets. Prices in ZAR with nationwide delivery.",
};

export default async function ShopPage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ sort: "featured" }),
  ]);

  return (
    <main className="page">
      <div className="shell pb-20">
        <header className="max-w-2xl py-10 md:py-14">
          <p className="eyebrow">Online shop</p>
          <h1 className="display mt-5 text-[clamp(2.3rem,6vw,3.8rem)]">
            The collection
          </h1>
          <p className="lede mt-6">
            {products.length} watches across five collections. Browse here, or
            message us on WhatsApp and we will help you choose.
          </p>
        </header>

        <nav aria-label="Collections" className="mb-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/shop/${c.slug}`}
                className="group relative block overflow-hidden"
              >
                <div className="relative aspect-[4/3] bg-[var(--color-sand)]">
                  {c.heroImage && (
                    <Image
                      src={c.heroImage}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)]/80 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <div className="display text-[1.05rem] text-[var(--color-chalk)]">
                      {c.name}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </nav>

        <div className="mb-8 flex items-center justify-between border-y border-[var(--color-rule)] py-4">
          <span className="micro">{products.length} watches</span>
          <span className="micro">{BRAND.tagline}</span>
        </div>

        <ProductGrid products={products} />
      </div>
    </main>
  );
}
