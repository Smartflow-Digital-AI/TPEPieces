import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCategories,
  getCategory,
  getCollection,
  getCollections,
  getProducts,
} from "@/lib/shop";
import type { CatalogueFilters } from "@/lib/shop/types";
import { ProductGrid } from "@/components/shop/ProductCard";
import { Filters, readFilterState } from "@/components/shop/Filters";

type Params = {
  params: Promise<{ category: string; collection: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateStaticParams() {
  const categories = await getCategories();
  const out: { category: string; collection: string }[] = [];
  for (const category of categories) {
    for (const collection of await getCollections(category.slug)) {
      out.push({ category: category.slug, collection: collection.slug });
    }
  }
  return out;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { collection: slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) return { title: "Not found" };
  return {
    title: collection.name,
    description: collection.description ?? collection.tagline ?? undefined,
  };
}

export default async function CollectionPage({ params, searchParams }: Params) {
  const { category: categorySlug, collection: collectionSlug } = await params;

  const [category, collection] = await Promise.all([
    getCategory(categorySlug),
    getCollection(collectionSlug),
  ]);

  // A collection reached under the wrong category is a 404, not a redirect:
  // that URL was never real.
  if (!category || !collection || collection.categorySlug !== categorySlug) {
    notFound();
  }

  const state = readFilterState(await searchParams, category.facets);
  const siblings = await getCollections(categorySlug);

  const products = await getProducts({
    category: categorySlug,
    collection: collectionSlug,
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
          <Link
            href={`/shop/${categorySlug}`}
            className="micro hover:text-[var(--color-charcoal)]"
          >
            {category.name}
          </Link>
          <span className="text-[var(--color-ash)]">/</span>
          <span className="micro text-[var(--color-charcoal)]">
            {collection.name}
          </span>
        </nav>

        <header className="max-w-2xl pb-10">
          <p className="eyebrow">{category.name}</p>
          <h1 className="display mt-4 text-[clamp(2.2rem,6vw,3.6rem)]">
            {collection.name}
          </h1>
          {collection.description && (
            <p className="lede mt-5">{collection.description}</p>
          )}
        </header>

        <div className="mb-8 flex flex-wrap items-center gap-x-2.5 gap-y-2.5">
          <span className="micro w-full sm:w-24 sm:shrink-0">Style</span>
          <Link href={`/shop/${categorySlug}`} className="pill">
            All
          </Link>
          {siblings.map((c) => (
            <Link
              key={c.slug}
              href={`/shop/${categorySlug}/${c.slug}`}
              className="pill"
              data-on={c.slug === collectionSlug}
            >
              {c.name}
            </Link>
          ))}
        </div>

        <Filters
          basePath={`/shop/${categorySlug}/${collectionSlug}`}
          facets={category.facets}
          state={state}
          count={products.length}
        />

        <ProductGrid products={products} emptyHref={`/shop/${categorySlug}`} />
      </div>
    </main>
  );
}
