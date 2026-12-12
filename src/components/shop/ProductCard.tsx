import Image from "next/image";
import Link from "next/link";
import { formatPriceShort, stockLabel } from "@/lib/shop/format";
import type { ProductSummary } from "@/lib/shop/types";

/**
 * Catalogue tile. Server component — the only interactive thing on it is
 * the link, so there is no reason to ship it to the browser.
 *
 * `priority` belongs on the first row only. Marking every card priority
 * tells the browser nothing is urgent, which is the same as marking none.
 */
export function ProductCard({
  product,
  priority = false,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw",
}: {
  product: ProductSummary;
  priority?: boolean;
  sizes?: string;
}) {
  const stock = stockLabel(product.totalStock);
  const onSale =
    product.compareAtCents !== null &&
    product.compareAtCents > product.priceCents;

  const saving = onSale
    ? Math.round(
        ((product.compareAtCents! - product.priceCents) /
          product.compareAtCents!) *
          100,
      )
    : 0;

  return (
    <Link href={`/product/${product.slug}`} className="card group block">
      <div className="card-media">
        {onSale && (
          <span className="tag" data-tone="sale">
            Save {saving}%
          </span>
        )}
        {!onSale && product.totalStock === 0 && (
          <span className="tag" data-tone="quiet">
            Sold out
          </span>
        )}

        {product.primaryImage ? (
          <Image
            src={product.primaryImage}
            alt={product.primaryImageAlt}
            width={1200}
            height={1200}
            sizes={sizes}
            priority={priority}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full w-full place-items-center">
            <span className="micro">Photograph to follow</span>
          </div>
        )}
      </div>

      <div className="mt-4">
        {product.categoryName && (
          <div className="micro">{product.categoryName}</div>
        )}

        <h3 className="display mt-1.5 text-[1.1rem] leading-tight">
          {product.name}
        </h3>

        {product.subtitle && (
          <p className="mt-1 text-[0.78rem] leading-relaxed text-[var(--color-ash)]">
            {product.subtitle}
          </p>
        )}

        <div className="mt-3 flex items-baseline gap-2.5">
          <span className="price text-[0.95rem] font-medium">
            {formatPriceShort(product.priceCents)}
          </span>
          {onSale && (
            <span className="price text-[0.8rem] text-[var(--color-ash)] line-through">
              {formatPriceShort(product.compareAtCents!)}
            </span>
          )}
        </div>

        <div className="mt-2.5">
          <span className="stock" data-tone={stock.tone}>
            {stock.text}
          </span>
        </div>
      </div>
    </Link>
  );
}

export function ProductGrid({
  products,
  priorityCount = 4,
  emptyHref = "/shop",
}: {
  products: ProductSummary[];
  priorityCount?: number;
  emptyHref?: string;
}) {
  if (products.length === 0) {
    return (
      <div className="border border-[var(--color-rule)] px-8 py-20 text-center">
        <p className="lede">Nothing matches that just yet.</p>
        <Link href={emptyHref} className="link-quiet mt-6 inline-block">
          See all watches
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}
