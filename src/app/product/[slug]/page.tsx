import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getProductSlugs, getRelatedProducts } from "@/lib/shop";
import { BRAND } from "@/lib/shop/brand";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { BuyPanel } from "@/components/shop/BuyPanel";
import { ProductCard } from "@/components/shop/ProductCard";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Not found" };

  return {
    title: product.name,
    description: product.description ?? product.subtitle ?? undefined,
    openGraph: {
      title: `${product.name} · ${BRAND.name}`,
      description: product.description ?? undefined,
      images: product.images[0] ? [{ url: product.images[0].src }] : undefined,
    },
  };
}

const PENDING = "To be confirmed";

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(slug, 4);
  const inStock = product.variants.some((v) => v.active && v.stock > 0);

  const confirmed = product.specs.filter((s) => s.value !== PENDING);
  const pending = product.specs.filter((s) => s.value === PENDING);

  /**
   * Product structured data. Without it Google shows no price and no
   * availability in search results, which for a shop is most of the value
   * of ranking at all.
   */
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.reference,
    description: product.description ?? undefined,
    image: product.images.map((i) => i.src),
    brand: {
      "@type": "Brand",
      name:
        product.specs.find((s) => s.label === "Brand" && s.value !== PENDING)
          ?.value ?? BRAND.name,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "ZAR",
      price: (product.priceCents / 100).toFixed(2),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: BRAND.legalName },
    },
  };

  return (
    <main className="page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="shell pb-20">
        <nav className="flex flex-wrap items-center gap-2 py-6">
          <Link href="/shop" className="micro hover:text-[var(--color-charcoal)]">
            Shop
          </Link>
          <span className="text-[var(--color-ash)]">/</span>
          <Link
            href={`/shop/${product.categorySlug}`}
            className="micro hover:text-[var(--color-charcoal)]"
          >
            {product.categoryName}
          </Link>
          <span className="text-[var(--color-ash)]">/</span>
          <span className="micro text-[var(--color-charcoal)]">
            {product.name}
          </span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <ProductGallery images={product.images} name={product.name} />

          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">{product.reference}</p>
            <h1 className="display mt-3 text-[clamp(2rem,4.5vw,3rem)]">
              {product.name}
            </h1>
            {product.subtitle && (
              <p className="mt-2 text-[0.9rem] text-[var(--color-ash)]">
                {product.subtitle}
              </p>
            )}
            {product.description && (
              <p className="lede mt-5">{product.description}</p>
            )}

            <div className="mt-9">
              <BuyPanel product={product} />
            </div>
          </div>
        </div>

        {/* Story + specification */}
        <section className="mt-20 grid gap-12 border-t border-[var(--color-rule)] pt-14 lg:grid-cols-2 lg:gap-20">
          {product.story && (
            <div>
              <p className="eyebrow">About this watch</p>
              <p className="lede mt-5 text-[1rem]">{product.story}</p>
            </div>
          )}

          <div>
            <p className="eyebrow">Specification</p>
            <dl className="mt-5">
              {confirmed.map((s, i) => (
                <div key={`${s.label}-${i}`} className="spec-row">
                  <dt>{s.label.trim()}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>

            {pending.length > 0 && (
              <div className="mt-7 border border-[var(--color-rule)] bg-[var(--color-bone)] p-5">
                <div className="micro">Awaiting confirmation</div>
                <p className="mt-2.5 text-[0.84rem] leading-relaxed text-[var(--color-slate)]">
                  We publish a specification only once it has been verified
                  with the supplier. Still to be confirmed for this model:{" "}
                  {pending.map((s) => s.label.trim().toLowerCase()).join(", ")}.
                </p>
                <p className="mt-2.5 text-[0.84rem] leading-relaxed text-[var(--color-slate)]">
                  Need one of these before you order?{" "}
                  <Link
                    href="/contact"
                    className="underline hover:text-[var(--color-charcoal)]"
                  >
                    Ask us
                  </Link>{" "}
                  and we will confirm it for you.
                </p>
              </div>
            )}
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-20">
            <div className="sec-head mb-8">
              <h2 className="display text-[clamp(1.6rem,3.5vw,2.3rem)]">
                You may also like
              </h2>
              <Link href="/shop" className="link-quiet">
                All watches
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
