"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { resolveCart } from "./queries";
import { cartTotals } from "./format";
import type { CartLine, CartTotals, ResolvedCartLine } from "./types";

/**
 * Cart state.
 *
 * localStorage holds variant ids and quantities only — never prices, names or
 * images. Everything else is resolved against the catalogue on load, so a
 * cart that has been sitting in a browser since a price change cannot carry
 * the old price into checkout.
 *
 * Reads and writes are wrapped: localStorage throws in private windows and in
 * embedded webviews with site data blocked, and an exception here would take
 * the whole page down.
 */

const STORAGE_KEY = "tpe.cart.v1";

interface CartContextValue {
  lines: ResolvedCartLine[];
  totals: CartTotals;
  /** False until the stored cart has been read and resolved. */
  ready: boolean;
  add: (variantId: string, productSlug: string, quantity?: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStored(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l): l is CartLine =>
        typeof l === "object" &&
        l !== null &&
        typeof (l as CartLine).variantId === "string" &&
        typeof (l as CartLine).quantity === "number",
    );
  } catch {
    return [];
  }
}

function writeStored(lines: CartLine[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Private window or blocked site data. The cart still works for this
    // session, it just will not survive a reload.
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [raw, setRaw] = useState<CartLine[]>([]);
  const [lines, setLines] = useState<ResolvedCartLine[]>([]);
  // `hydrated`: localStorage has been read. `ready`: the stored lines have
  // also been resolved against the catalogue at least once. Consumers get
  // `ready`, otherwise a page loaded directly (checkout, after a refresh)
  // sees "ready with an empty bag" for a moment and redirects away.
  const [hydrated, setHydrated] = useState(false);
  const [ready, setReady] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Hydrate once on mount. Doing this in useState's initialiser would run it
  // during SSR too and mismatch the server HTML.
  useEffect(() => {
    setRaw(readStored());
    setHydrated(true);
  }, []);

  // Re-resolve whenever the stored lines change.
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    resolveCart(raw)
      .then((resolved) => {
        if (!cancelled) setLines(resolved);
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [raw, hydrated]);

  useEffect(() => {
    if (hydrated) writeStored(raw);
  }, [raw, hydrated]);

  // Another tab changed the cart.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setRaw(readStored());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback(
    (variantId: string, productSlug: string, quantity = 1) => {
      setRaw((prev) => {
        const existing = prev.find((l) => l.variantId === variantId);
        if (existing) {
          return prev.map((l) =>
            l.variantId === variantId
              ? { ...l, quantity: l.quantity + quantity }
              : l,
          );
        }
        return [...prev, { variantId, productSlug, quantity }];
      });
      setIsOpen(true);
    },
    [],
  );

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    setRaw((prev) =>
      quantity < 1
        ? prev.filter((l) => l.variantId !== variantId)
        : prev.map((l) => (l.variantId === variantId ? { ...l, quantity } : l)),
    );
  }, []);

  const remove = useCallback((variantId: string) => {
    setRaw((prev) => prev.filter((l) => l.variantId !== variantId));
  }, []);

  const clear = useCallback(() => setRaw([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      totals: cartTotals(lines),
      ready,
      add,
      setQuantity,
      remove,
      clear,
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
    }),
    [lines, ready, add, setQuantity, remove, clear, isOpen],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
