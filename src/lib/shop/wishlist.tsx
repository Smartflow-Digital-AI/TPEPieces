"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

/**
 * Wishlist.
 *
 * Product slugs in localStorage, nothing else — the products themselves are
 * resolved from the catalogue at render time, so a wishlist saved months ago
 * cannot show a stale price.
 *
 * Reads and writes are wrapped: localStorage throws in private windows and
 * in embedded webviews with site data blocked, and an exception here would
 * take down every page, since the provider wraps the whole app.
 */

const KEY = "tpe.wishlist.v1";

interface WishlistValue {
  slugs: string[];
  ready: boolean;
  has: (slug: string) => boolean;
  toggle: (slug: string) => void;
  remove: (slug: string) => void;
  clear: () => void;
}

const WishlistContext = createContext<WishlistValue | null>(null);

function read(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((s): s is string => typeof s === "string")
      : [];
  } catch {
    return [];
  }
}

function write(slugs: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(slugs));
  } catch {
    // Private window or blocked site data. The wishlist still works for
    // this session, it just will not survive a reload.
  }
}

export function WishlistProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  // Hydrate on mount rather than in useState's initialiser, which would run
  // during SSR too and mismatch the server HTML.
  useEffect(() => {
    setSlugs(read());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) write(slugs);
  }, [slugs, ready]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) setSlugs(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggle = useCallback((slug: string) => {
    setSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }, []);

  const remove = useCallback((slug: string) => {
    setSlugs((prev) => prev.filter((s) => s !== slug));
  }, []);

  const value = useMemo<WishlistValue>(
    () => ({
      slugs,
      ready,
      has: (slug) => slugs.includes(slug),
      toggle,
      remove,
      clear: () => setSlugs([]),
    }),
    [slugs, ready, toggle, remove],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
