import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCategories,
  getCategory,
  getCollections,
  getProducts,
} from "@/lib/shop";
import type { CatalogueFilters } from "@/lib/shop/types";
import { ProductGrid } from "@/components/shop/ProductCard";
import { Filters, readFilterState } from "@/components/shop/Filters";

type Params = {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getCategory(slug);
  if (!category) return { title: "Not found" };
  return {
    title: category.name,
    description: category.description ?? category.tagline ?? undefined,
  };
}

export default async function CategoryPage({ params, searchParams }: Params) {
  const { category: slug } = await params;
  const [category, allCategories] = await Promise.all([
    getCategory(slug),
    getCategories(),
  ]);

  if (!category) notFound();

  const state = readFilterState(await searchParams, category.facets);
  const collections = await getCollections(slug);

  const products = await getProducts({
    category: slug,
    facets: state.facets,
    inStockOnly: state.inStockOnly,
    sort: state.sort as CatalogueFilters["sort"],
  });

  return (
    <main className="page">
      <div className="shell pb-20">
        <nav className="flex flex-wrap items-center gap-2 py-6">
          <Link href="/shop" className="micro hover:text-[var(--color-charcoal)]">
            Shop
          </Link>
          <span className="text-[var(--color-ash)]">/</span>
          <span className="micro text-[var(--color-charcoal)]">
            {category.name}
          </span>
        </nav>

        <header className="max-w-2xl pb-10">
          <p className="eyebrow">{category.tagline}</p>
          <h1 className="display mt-4 text-[clamp(2.2rem,6vw,3.6rem)]">
            {category.name}
          </h1>
          {category.description && (
            <p className="lede mt-5">{category.description}</p>
          )}
        </header>

        <div className="mb-8 flex flex-wrap items-center gap-2.5">
          {allCategories.map((c) => (
            <Link
              key={c.slug}
              href={`/shop/${c.slug}`}
              className="pill"
              data-on={c.slug === slug}
            >
              {c.name.replace(" Collection", "").replace(" & Combos", "")}
            </Link>
          ))}
        </div>

        {collections.length > 0 && (
          <div className="mb-8 flex flex-wrap items-center gap-x-2.5 gap-y-2.5">
            <span className="micro w-full sm:w-24 sm:shrink-0">Style</span>
            <span className="pill" data-on={true}>
              All
            </span>
            {collections.map((c) => (
              <Link
                key={c.slug}
                href={`/shop/${slug}/${c.slug}`}
                className="pill"
              >
                {c.name}
              </Link>
            ))}
          </div>
        )}

        <Filters
          basePath={`/shop/${slug}`}
          facets={category.facets}
          state={state}
          count={products.length}
        />

        <ProductGrid products={products} emptyHref={`/shop/${slug}`} />
      </div>
    </main>
  );
}
