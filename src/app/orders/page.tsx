"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BRAND } from "@/lib/shop/brand";

/**
 * Order lookup without an account.
 *
 * Order numbers are sequential and therefore guessable, so the number alone
 * must never be enough — the email has to match too. In this build the only
 * orders that exist are the ones this browser placed, so the lookup reads
 * sessionStorage; with the backend live this becomes a server action that
 * checks both fields against the orders table and rate-limits attempts.
 */
export default function OrdersPage() {
  const router = useRouter();
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function lookup(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const key = `tpe.order.${number.trim().toUpperCase()}`;
    let raw: string | null = null;
    try {
      raw = sessionStorage.getItem(key);
    } catch {
      /* private window */
    }

    if (!raw) {
      setError(
        "We cannot find that order in this browser session. In this build orders are only held until you close the tab.",
      );
      return;
    }

    const order = JSON.parse(raw) as { email: string };
    if (order.email.toLowerCase() !== email.trim().toLowerCase()) {
      // Same message either way — a different one here would confirm that
      // the order number exists, which is half of what an attacker needs.
      setError(
        "We cannot find that order in this browser session. In this build orders are only held until you close the tab.",
      );
      return;
    }

    router.push(`/order/${number.trim().toUpperCase()}`);
  }

  return (
    <main className="page">
      <div className="shell pb-24">
        <div className="mx-auto max-w-xl py-10 sm:py-16">
          <p className="eyebrow">Track an order</p>
          <h1 className="display mt-5 text-[clamp(2.2rem,5.5vw,3.6rem)] text-charcoal">
            Where is it?
          </h1>
          <p className="lede mt-6">
            Enter the order number from your confirmation email and the
            address it was sent to.
          </p>

          <form onSubmit={lookup} className="mt-10 space-y-6">
            <label className="field">
              <span>Order number</span>
              <input
                className="input"
                placeholder="TPE-26-0001"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                required
              />
            </label>

            <label className="field">
              <span>Email address</span>
              <input
                type="email"
                className="input"
                placeholder="you@example.co.za"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            {error && <p className="err">{error}</p>}

            <button type="submit" className="btn w-full" data-variant="dark">
              Find my order
            </button>
          </form>

          <div className="h-px bg-rule my-10 w-full" />

          <p className="text-[0.84rem] leading-relaxed text-slate">
            Lost the number? Call{" "}
            <a
              href={`tel:${BRAND.phone.replace(/\s/g, "")}`}
              className="text-charcoal hover:text-charcoal"
            >
              {BRAND.phone}
            </a>{" "}
            or email{" "}
            <a
              href={`mailto:${BRAND.email}`}
              className="text-charcoal hover:text-charcoal"
            >
              {BRAND.email}
            </a>{" "}
            and we will find it from your name.
          </p>

          <Link href="/shop" className="link-quiet mt-8 inline-block">
            Back to the shop
          </Link>
        </div>
      </div>
    </main>
  );
}
