import type { Metadata } from "next";
import Link from "next/link";
import {
  TESTIMONIALS,
  TESTIMONIALS_ARE_PLACEHOLDER,
} from "@/lib/shop/testimonials";

export const metadata: Metadata = {
  title: "Testimonials",
  description: "What customers say about TPE Timepieces.",
};

export default function TestimonialsPage() {
  return (
    <main className="page">
      <div className="shell pb-20">
        <header className="max-w-2xl py-10 md:py-14">
          <p className="eyebrow">Testimonials</p>
          <h1 className="display mt-5 text-[clamp(2.3rem,6vw,3.8rem)]">
            In their words
          </h1>
          <p className="lede mt-6">
            Every review here comes from a customer who bought from us.
          </p>
        </header>

        {TESTIMONIALS_ARE_PLACEHOLDER && (
          <div className="mb-10 border border-[var(--color-gold)] bg-[var(--color-bone)] px-5 py-4">
            <p className="text-[0.84rem] leading-relaxed text-[var(--color-slate)]">
              <strong className="font-semibold text-[var(--color-charcoal)]">
                Placeholder content.
              </strong>{" "}
              These are examples showing the layout, not real reviews. Replace
              them in <code>src/lib/shop/testimonials.ts</code> before launch —
              publishing invented reviews as genuine is prohibited under
              section 41 of the Consumer Protection Act.
            </p>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <figure
              key={i}
              className="border border-[var(--color-rule)] bg-[var(--color-bone)] p-7"
            >
              <div className="text-[0.9rem] tracking-[0.2em] text-[var(--color-gold)]">
                {"★".repeat(t.stars)}
                <span className="text-[var(--color-rule)]">
                  {"★".repeat(5 - t.stars)}
                </span>
              </div>
              <blockquote className="display mt-5 text-[1.15rem] leading-snug">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className="micro mt-5">
                {t.name} — {t.city}
                {t.product && (
                  <span className="mt-1 block normal-case tracking-normal">
                    {t.product}
                  </span>
                )}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-16 border-t border-[var(--color-rule)] pt-12 text-center">
          <h2 className="display text-[1.8rem]">Bought from us?</h2>
          <p className="lede mx-auto mt-4 max-w-md">
            We would like to hear how it went — good or otherwise.
          </p>
          <Link href="/contact" className="btn mt-7" data-variant="dark">
            Leave a review
          </Link>
        </div>
      </div>
    </main>
  );
}
