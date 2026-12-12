"use client";

import { useState } from "react";
import { subscribe } from "@/lib/shop";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("busy");
    const res = await subscribe(email.trim());
    if (res.ok) {
      setState("done");
      setEmail("");
    } else {
      setState("error");
      setMessage(res.error ?? "That did not go through. Try again.");
    }
  }

  if (state === "done") {
    return (
      <div>
        <div className="micro">Newsletter</div>
        <p className="lede mt-4 text-[0.86rem]">
          You&rsquo;re on the list. We write when there is something to say,
          which is rarely.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <label htmlFor="newsletter-email" className="micro">
        Newsletter
      </label>
      <p className="mt-3 text-[0.8rem] leading-relaxed text-smoke">
        New references and workshop notes. No more than once a month.
      </p>
      <div className="mt-4 flex max-w-sm">
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.co.za"
          className="min-w-0 flex-1 rounded-none border border-rule-dark bg-transparent px-4 py-3 text-base text-chalk placeholder:text-dim focus:border-gold focus:outline-none sm:text-[0.86rem]"
        />
        <button
          type="submit"
          disabled={state === "busy"}
          className="btn border-l-0"
        >
          {state === "busy" ? "…" : "Join"}
        </button>
      </div>
      {state === "error" && (
        <p className="mt-3 text-[0.78rem] text-gold">{message}</p>
      )}
    </form>
  );
}
