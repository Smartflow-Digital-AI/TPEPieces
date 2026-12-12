import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCategories, getProducts } from "@/lib/shop";
import { formatPrice, formatPriceShort } from "@/lib/shop/format";

export const metadata: Metadata = {
  title: "Stock overview",
  robots: { index: false, follow: false },
};

/**
 * Read-only stock overview.
 *
 * NOT a real admin, and deliberately so. A real one needs authentication,
 * an audit trail and write access — and Supabase's own dashboard already
 * provides all three for free at this catalogue size. This exists to show
 * the shape of the data and to make low stock visible at a glance.
 *
 * It is noindex'd but not access-controlled, because everything on it is
 * already public on the shop pages. Do not add anything here that is not —
 * the moment it shows orders or customers it needs a login.
 */
export default async function AdminPage() {
  const categories = await getCategories();
  const products = await getProducts({ sort: "name" });

  const totalStock = products.reduce((s, p) => s + p.totalStock, 0);
  const stockValue = products.reduce(
    (s, p) => s + p.totalStock * p.priceCents,
    0,
  );
  const lowStock = products.filter((p) => p.totalStock > 0 && p.totalStock <= 3);
  const soldOut = products.filter((p) => p.totalStock === 0);

  const tiles = [
    { label: "Products", value: String(products.length) },
    { label: "Categories", value: String(categories.length) },
    { label: "Units in stock", value: String(totalStock) },
    { label: "Stock at retail", value: formatPriceShort(stockValue) },
  ];

  return (
    <main className="page">
      <div className="shell pb-24">
        <header className="py-10 sm:py-14">
          <p className="eyebrow">Internal</p>
          <h1 className="display mt-5 text-[clamp(2.2rem,5.5vw,3.6rem)] text-charcoal">
            Stock overview
          </h1>
          <p className="lede mt-6 max-w-xl">
            Read-only. Editing happens in the Supabase dashboard until the
            catalogue outgrows it.
          </p>
        </header>

        <div className="grid gap-5 border-y border-rule py-7 sm:grid-cols-2 lg:grid-cols-4">
          {tiles.map((t) => (
            <div key={t.label}>
              <div className="micro">{t.label}</div>
              <div className="display mt-2 text-[2rem] text-charcoal">
                {t.value}
              </div>
            </div>
          ))}
        </div>

        {(lowStock.length > 0 || soldOut.length > 0) && (
          <section className="mt-12">
            <h2 className="micro text-gold-dim">Needs attention</h2>
            <ul className="mt-5 space-y-2.5">
              {soldOut.map((p) => (
                <li key={p.id} className="text-[0.88rem]">
                  <span className="stock" data-tone="out">
                    Sold out
                  </span>
                  <Link
                    href={`/product/${p.slug}`}
                    className="ml-3 text-charcoal hover:text-charcoal"
                  >
                    {p.name}
                  </Link>
                  <span className="micro ml-3">{p.reference}</span>
                </li>
              ))}
              {lowStock.map((p) => (
                <li key={p.id} className="text-[0.88rem]">
                  <span className="stock" data-tone="low">
                    {p.totalStock} left
                  </span>
                  <Link
                    href={`/product/${p.slug}`}
                    className="ml-3 text-charcoal hover:text-charcoal"
                  >
                    {p.name}
                  </Link>
                  <span className="micro ml-3">{p.reference}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-14">
          <h2 className="micro">All products</h2>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[46rem] border-collapse text-[0.86rem]">
              <thead>
                <tr className="border-y border-rule">
                  {[
                    "",
                    "Product",
                    "Reference",
                    "Category",
                    "Price",
                    "Stock",
                    "Value",
                  ].map((h) => (
                    <th
                      key={h}
                      className="micro py-3 pr-4 text-left font-normal"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b border-rule">
                    <td className="py-3 pr-4">
                      <div className="relative h-10 w-9 overflow-hidden bg-sand">
                        {p.primaryImage && (
                          <Image
                            src={p.primaryImage}
                            alt=""
                            fill
                            sizes="36px"
                            className="object-cover"
                          />
                        )}
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <Link
                        href={`/product/${p.slug}`}
                        className="text-charcoal hover:text-gold-dim"
                      >
                        {p.name}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 price text-[0.76rem] text-slate">
                      {p.reference}
                    </td>
                    <td className="py-3 pr-4 text-slate">{p.categoryName}</td>
                    <td className="py-3 pr-4 price">
                      {formatPrice(p.priceCents)}
                    </td>
                    <td className="py-3 pr-4 price">
                      <span
                        style={{
                          color:
                            p.totalStock === 0
                              ? "var(--color-slate)"
                              : p.totalStock <= 3
                                ? "var(--color-gold-dim)"
                                : undefined,
                        }}
                      >
                        {p.totalStock}
                      </span>
                    </td>
                    <td className="py-3 pr-4 price text-slate">
                      {formatPriceShort(p.totalStock * p.priceCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <p className="mt-10 max-w-2xl text-[0.76rem] leading-relaxed text-ash">
          Orders are not listed here. They contain customer names, addresses
          and phone numbers, and this page has no authentication — adding
          them would publish them. Order management belongs behind a login,
          or in the Supabase dashboard.
        </p>
      </div>
    </main>
  );
}
