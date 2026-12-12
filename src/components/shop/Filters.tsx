import Link from "next/link";
import type { Facet } from "@/lib/shop/types";

/**
 * Facet filter bar.
 *
 * Filters are links, not state. That keeps the page a server component, makes
 * a filtered view shareable, and means the back button does what the customer
 * expects. The facets themselves come from the category, so adding a filter
 * to Instruments is a row in `category_facets`, not a change here.
 */

export interface FilterState {
  facets: Record<string, string>;
  inStockOnly: boolean;
  sort: string;
}

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price ↑" },
  { value: "price-desc", label: "Price ↓" },
  { value: "name", label: "A–Z" },
] as const;

/** Build an href that changes one thing and preserves the rest. */
export function buildHref(
  basePath: string,
  state: FilterState,
  patch: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(state.facets)) {
    if (value) params.set(key, value);
  }
  if (state.inStockOnly) params.set("stock", "1");
  if (state.sort && state.sort !== "featured") params.set("sort", state.sort);

  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) params.delete(key);
    else params.set(key, value);
  }

  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** "automatic" reads badly in a pill; "Automatic" does. */
function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function Filters({
  basePath,
  facets,
  state,
  count,
}: {
  basePath: string;
  facets: Facet[];
  state: FilterState;
  count: number;
}) {
  const enumFacets = facets.filter(
    (f) => f.kind === "enum" && (f.options?.length ?? 0) > 1,
  );
  const active =
    Object.values(state.facets).some(Boolean) || state.inStockOnly;

  return (
    <div className="mb-10 border-y border-rule py-5">
      <div className="flex flex-col gap-5">
        {enumFacets.map((facet) => (
          <div
            key={facet.key}
            className="flex flex-wrap items-center gap-x-3 gap-y-2.5"
          >
            <span className="micro w-full sm:w-28 sm:shrink-0">
              {facet.label}
            </span>
            <Link
              href={buildHref(basePath, state, { [facet.key]: undefined })}
              className="pill"
              data-on={!state.facets[facet.key]}
            >
              All
            </Link>
            {facet.options!.map((option) => (
              <Link
                key={option}
                href={buildHref(basePath, state, { [facet.key]: option })}
                className="pill"
                data-on={state.facets[facet.key] === option}
              >
                {titleCase(option)}
                {facet.unit ? ` ${facet.unit}` : ""}
              </Link>
            ))}
          </div>
        ))}

        <div className="sec-head gap-y-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="micro w-full sm:w-28 sm:shrink-0">
              Availability
            </span>
            <Link
              href={buildHref(basePath, state, {
                stock: state.inStockOnly ? undefined : "1",
              })}
              className="pill"
              data-on={state.inStockOnly}
            >
              In stock only
            </Link>
            {active && (
              <Link href={basePath} className="link-quiet ml-2">
                Clear all
              </Link>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="micro">
              {count} {count === 1 ? "item" : "items"}
            </span>
            {SORTS.map((s) => (
              <Link
                key={s.value}
                href={buildHref(basePath, state, {
                  sort: s.value === "featured" ? undefined : s.value,
                })}
                className="micro transition-colors hover:text-charcoal"
                style={{
                  color:
                    state.sort === s.value ? "var(--color-gold-dim)" : undefined,
                }}
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Read filter state out of the URL for a given category's facets. */
export function readFilterState(
  params: Record<string, string | string[] | undefined>,
  facets: Facet[],
): FilterState {
  const one = (k: string) =>
    Array.isArray(params[k]) ? params[k][0] : (params[k] as string | undefined);

  const selected: Record<string, string> = {};
  for (const facet of facets) {
    const value = one(facet.key);
    // Only accept a value the facet actually offers — a hand-edited query
    // string should narrow nothing rather than return an empty grid.
    if (value && (facet.options?.includes(value) ?? false)) {
      selected[facet.key] = value;
    }
  }

  const sort = one("sort");
  return {
    facets: selected,
    inStockOnly: one("stock") === "1",
    sort: ["price-asc", "price-desc", "name"].includes(sort ?? "")
      ? sort!
      : "featured",
  };
}
