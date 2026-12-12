import type { Metadata } from "next";
import Link from "next/link";
import { getProducts } from "@/lib/shop";
import { ProductGrid } from "@/components/shop/ProductCard";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: true },
};

/**
 * Search across the catalogue.
 *
 * A plain substring match over name, reference, subtitle and category. With
 * a catalogue this size that is genuinely the right tool — a search index
 * would be more machinery than the problem deserves until there are a few
 * hundred products.
 */
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (raw ?? "").trim();

  const all = await getProducts({});
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);

  const results =
    terms.length === 0
      ? []
      : all.filter((p) => {
          const haystack = [
            p.name,
            p.reference,
            p.subtitle ?? "",
            p.categoryName,
            p.collectionName ?? "",
          ]
            .join(" ")
            .toLowerCase();
          return terms.every((t) => haystack.includes(t));
        });

  return (
    <main className="page">
      <div className="shell pb-20">
        <header className="max-w-2xl py-10 md:py-14">
          <p className="eyebrow">Search</p>
          <h1 className="display mt-5 text-[clamp(2rem,5vw,3.2rem)]">
            {query ? `“${query}”` : "What are you looking for?"}
          </h1>
          {query && (
            <p className="lede mt-5">
              {results.length} {results.length === 1 ? "result" : "results"}
            </p>
          )}
        </header>

        <form action="/search" className="mb-10 flex max-w-lg">
          <input
            name="q"
            defaultValue={query}
            placeholder="Try “skeleton”, “leather”, “chronograph”…"
            aria-label="Search watches"
            className="input"
          />
          <button type="submit" className="btn border-l-0" data-variant="dark">
            Search
          </button>
        </form>

        {query ? (
          <ProductGrid products={results} />
        ) : (
          <div className="border border-[var(--color-rule)] px-8 py-16 text-center">
            <p className="lede">Search by name, style, strap or reference.</p>
            <Link href="/shop" className="link-quiet mt-6 inline-block">
              Or browse everything
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
