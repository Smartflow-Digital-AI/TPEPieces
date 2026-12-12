"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/shop/cart";
import { BRAND } from "@/lib/shop/brand";

const COLLECTIONS = [
  { label: "Men's", href: "/shop/mens" },
  { label: "Women's", href: "/shop/womens" },
  { label: "Premium", href: "/shop/premium" },
  { label: "Couples'", href: "/shop/couples" },
  { label: "Gift Sets", href: "/shop/gift-sets" },
];

const LINKS = [
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { totals, open } = useCart();

  const [menu, setMenu] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const shopRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMenu(false);
    setShopOpen(false);
    setSearch(false);
  }, [pathname]);

  // Close the dropdown on outside click and on Escape. A menu you can only
  // close by choosing from it is a trap.
  useEffect(() => {
    if (!shopOpen) return;
    const onDown = (e: MouseEvent) => {
      if (shopRef.current && !shopRef.current.contains(e.target as Node)) {
        setShopOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShopOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [shopOpen]);

  useEffect(() => {
    if (search) searchRef.current?.focus();
  }, [search]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  const inShop = pathname.startsWith("/shop") || pathname.startsWith("/product");

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--color-rule-dark)] bg-[var(--color-ink)]/95 backdrop-blur-xl">
      <nav className="shell flex items-center justify-between gap-4 py-3.5 md:py-4">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <Image
            src="/brand/tpe-logo.png"
            alt=""
            width={44}
            height={44}
            priority
            className="h-10 w-10 object-cover md:h-11 md:w-11"
          />
          <span className="hidden sm:block">
            <span className="display block text-[1.05rem] leading-none tracking-[0.1em] text-[var(--color-gold)]">
              TPE
            </span>
            <span className="mt-1 block text-[0.56rem] font-medium uppercase leading-none tracking-[0.3em] text-[var(--color-dim)]">
              Timepieces
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-7 lg:flex">
          <div ref={shopRef} className="relative">
            <button
              className="navlink text-[var(--color-smoke)] hover:text-[var(--color-gold)]"
              style={{ color: inShop ? "var(--color-gold)" : undefined }}
              onClick={() => setShopOpen((o) => !o)}
              aria-expanded={shopOpen}
              aria-haspopup="true"
            >
              Shop <span aria-hidden>{shopOpen ? "−" : "+"}</span>
            </button>

            {shopOpen && (
              <div className="absolute left-0 top-full z-50 mt-4 w-56 border border-[var(--color-rule-dark)] bg-[var(--color-ink-2)] p-2">
                <Link
                  href="/shop"
                  className="block px-4 py-2.5 text-[0.9rem] text-[var(--color-chalk)] transition-colors hover:bg-[var(--color-char)] hover:text-[var(--color-gold)]"
                >
                  All watches
                </Link>
                <div className="my-1 h-px bg-[var(--color-rule-dark)]" />
                {COLLECTIONS.map((c) => (
                  <Link
                    key={c.href}
                    href={c.href}
                    className="block px-4 py-2.5 text-[0.9rem] text-[var(--color-smoke)] transition-colors hover:bg-[var(--color-char)] hover:text-[var(--color-gold)]"
                  >
                    {c.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/special-offers"
            className="navlink text-[var(--color-gold)] hover:text-[var(--color-gold-2)]"
          >
            Offers
          </Link>

          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="navlink text-[var(--color-smoke)] hover:text-[var(--color-gold)]"
              style={{
                color: pathname.startsWith(l.href)
                  ? "var(--color-gold)"
                  : undefined,
              }}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {search ? (
            <form onSubmit={submitSearch} className="hidden md:block">
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onBlur={() => !query && setSearch(false)}
                placeholder="Search watches…"
                aria-label="Search watches"
                className="w-48 border-b border-[var(--color-rule-dark)] bg-transparent px-1 py-1.5 text-[0.85rem] text-[var(--color-chalk)] placeholder:text-[var(--color-dim)] focus:border-[var(--color-gold)] focus:outline-none"
              />
            </form>
          ) : (
            <button
              onClick={() => setSearch(true)}
              className="navlink hidden px-2 py-1 text-[var(--color-smoke)] hover:text-[var(--color-gold)] md:block"
              aria-label="Search"
            >
              Search
            </button>
          )}

          <Link
            href="/wishlist"
            className="navlink hidden px-2 py-1 text-[var(--color-smoke)] hover:text-[var(--color-gold)] sm:block"
          >
            Wishlist
          </Link>

          <button
            onClick={open}
            className="navlink relative px-2 py-1 text-[var(--color-smoke)] hover:text-[var(--color-gold)]"
            aria-label={`Cart, ${totals.itemCount} ${totals.itemCount === 1 ? "item" : "items"}`}
          >
            Cart
            {totals.itemCount > 0 && (
              <span className="cart-count">{totals.itemCount}</span>
            )}
          </button>

          <button
            className="navlink px-2 py-1 text-[var(--color-smoke)] hover:text-[var(--color-gold)] lg:hidden"
            onClick={() => setMenu((o) => !o)}
            aria-expanded={menu}
            aria-label="Menu"
          >
            {menu ? "Close" : "Menu"}
          </button>
        </div>
      </nav>

      {menu && (
        <div className="max-h-[80vh] overflow-y-auto border-t border-[var(--color-rule-dark)] bg-[var(--color-ink)] px-5 py-6 lg:hidden">
          <form onSubmit={submitSearch} className="mb-6">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search watches…"
              aria-label="Search watches"
              className="w-full border border-[var(--color-rule-dark)] bg-[var(--color-ink-2)] px-4 py-3 text-[0.9rem] text-[var(--color-chalk)] placeholder:text-[var(--color-dim)] focus:border-[var(--color-gold)] focus:outline-none"
            />
          </form>

          <div className="text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-[var(--color-gold)]">
            Shop
          </div>
          <div className="mt-4 flex flex-col gap-3.5 border-l border-[var(--color-rule-dark)] pl-4">
            <Link href="/shop" className="text-[0.95rem] text-[var(--color-chalk)]">
              All watches
            </Link>
            {COLLECTIONS.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="text-[0.95rem] text-[var(--color-smoke)]"
              >
                {c.label}
              </Link>
            ))}
          </div>

          <div className="my-6 h-px bg-[var(--color-rule-dark)]" />

          <div className="flex flex-col gap-4">
            <Link href="/special-offers" className="navlink text-[var(--color-gold)]">
              Special Offers
            </Link>
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="navlink text-[var(--color-smoke)]"
              >
                {l.label}
              </Link>
            ))}
            <Link href="/wishlist" className="navlink text-[var(--color-smoke)]">
              Wishlist
            </Link>
            <Link href="/quote" className="navlink text-[var(--color-smoke)]">
              Bulk Orders
            </Link>
          </div>

          <a
            href={`tel:${BRAND.phoneIntl}`}
            className="btn mt-7 w-full"
            data-variant="gold"
          >
            Call {BRAND.phone}
          </a>
        </div>
      )}
    </header>
  );
}
