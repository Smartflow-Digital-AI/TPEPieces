import Image from "next/image";
import Link from "next/link";
import { getCategories, getFeaturedProducts, getProducts } from "@/lib/shop";
import { ProductCard } from "@/components/shop/ProductCard";
import { BRAND, whatsappLink } from "@/lib/shop/brand";
import { TESTIMONIALS } from "@/lib/shop/testimonials";

/**
 * Homepage.
 *
 * Copy is lifted from section 14 of the client's brief rather than
 * rewritten — they have already decided how they want to sound.
 *
 * The hero is a photograph, not a canvas. The previous build put a WebGL
 * scene here and it cost roughly 200 kB of JavaScript and a visible stall
 * before anything appeared. A product photograph says the same thing in one
 * paint, and this page now ships no 3D at all.
 */
export default async function Home() {
  const [categories, featured, all] = await Promise.all([
    getCategories(),
    getFeaturedProducts(4),
    getProducts({}),
  ]);

  const onOffer = all.filter(
    (p) => p.compareAtCents && p.compareAtCents > p.priceCents,
  );

  return (
    <main>
      {/* ---- Hero ---------------------------------------------------- */}
      <section className="band-dark relative">
        <div className="shell grid items-center gap-10 pb-16 pt-28 md:gap-16 md:pb-24 md:pt-36 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="eyebrow">{BRAND.address.city}, South Africa</p>

            <h1 className="display mt-6 text-[clamp(2.6rem,7vw,4.6rem)] text-[var(--color-chalk)]">
              Timeless elegance.
              <br />
              <em className="text-[var(--color-gold)]">Exceptional</em> style.
            </h1>

            <p className="lede mt-7 max-w-md">
              Discover a collection of sophisticated timepieces designed to
              complement every occasion, personality and lifestyle. Make every
              second count with {BRAND.name}.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/shop" className="btn" data-variant="gold" data-size="lg">
                Shop the collection
              </Link>
              <a
                href={whatsappLink(
                  `Good day ${BRAND.name}, I would like to enquire about a watch.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                data-size="lg"
              >
                Enquire on WhatsApp
              </a>
            </div>

            <p className="mt-8 text-[0.78rem] text-[var(--color-dim)]">
              Nationwide delivery · Free over R 1 500 · 12-month warranty
            </p>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden bg-[var(--color-char)] sm:aspect-[5/5]">
              <Image
                src="/products/lige-moonphase-black-1.jpg"
                alt="LIGE moonphase chronograph worn with a suit"
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            {/* A gold hairline that breaks the frame — the one decorative
                gesture on the page. */}
            <div
              aria-hidden
              className="absolute -bottom-4 -left-4 h-24 w-24 border-b border-l border-[var(--color-gold)] sm:-bottom-6 sm:-left-6 sm:h-32 sm:w-32"
            />
          </div>
        </div>
      </section>

      {/* ---- Collections -------------------------------------------- */}
      <section className="shell py-16 md:py-24">
        <div className="sec-head mb-10">
          <div className="max-w-xl">
            <p className="eyebrow">Shop the collection</p>
            <h2 className="display mt-5 text-[clamp(1.9rem,4.5vw,2.9rem)]">
              Explore our men&rsquo;s, women&rsquo;s, premium and
              couples&rsquo; watches.
            </h2>
          </div>
          <Link href="/shop" className="link-quiet">
            View all
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <Link
              key={c.slug}
              href={`/shop/${c.slug}`}
              className={`group relative block overflow-hidden ${
                i === 0 ? "lg:col-span-2" : ""
              }`}
            >
              <div
                className={`relative bg-[var(--color-sand)] ${
                  i === 0 ? "aspect-[16/10] lg:aspect-[2/1]" : "aspect-[16/10]"
                }`}
              >
                {c.heroImage && (
                  <Image
                    src={c.heroImage}
                    alt=""
                    fill
                    sizes={
                      i === 0
                        ? "(min-width: 1024px) 66vw, 100vw"
                        : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    }
                    className="object-cover transition-transform duration-[900ms] group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)]/85 via-[var(--color-ink)]/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <div className="display text-[1.5rem] text-[var(--color-chalk)]">
                    {c.name}
                  </div>
                  {c.tagline && (
                    <div className="mt-1.5 text-[0.8rem] text-[var(--color-smoke)]">
                      {c.tagline}
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---- Featured ------------------------------------------------ */}
      <section className="band-bone border-y border-[var(--color-rule)] py-16 md:py-24">
        <div className="shell">
          <div className="sec-head mb-10">
            <div>
              <p className="eyebrow">Featured</p>
              <h2 className="display mt-5 text-[clamp(1.9rem,4.5vw,2.9rem)]">
                This season&rsquo;s picks
              </h2>
            </div>
            <Link href="/shop" className="link-quiet">
              All watches
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 2} />
            ))}
          </div>
        </div>
      </section>

      {/* ---- Why choose us ------------------------------------------- */}
      <section className="shell py-16 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Why choose {BRAND.name}?</p>
          <h2 className="display mt-5 text-[clamp(1.9rem,4.5vw,2.9rem)]">
            A watch is more than an accessory.
          </h2>
          <p className="lede mt-5">
            It is a statement of personality, confidence, elegance and
            individuality.
          </p>
        </div>

        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              h: "Stylish designs",
              p: "Carefully selected pieces, from classic and professional to bold and contemporary.",
            },
            {
              h: "Competitive prices",
              p: "Sophisticated watches made accessible, without compromising on style.",
            },
            {
              h: "Convenient shopping",
              p: "Order online at any hour, or message us on WhatsApp and we will help you choose.",
            },
            {
              h: "For every occasion",
              p: "For yourself, for a celebration, or as the gift someone keeps for years.",
            },
          ].map((item) => (
            <div key={item.h}>
              <div className="rule-gold mb-5" />
              <h3 className="display text-[1.2rem]">{item.h}</h3>
              <p className="mt-3 text-[0.88rem] leading-relaxed text-[var(--color-slate)]">
                {item.p}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ---- Special offers ------------------------------------------ */}
      {onOffer.length > 0 && (
        <section className="band-dark py-16 md:py-20">
          <div className="shell">
            <div className="sec-head mb-10">
              <div>
                <p className="eyebrow">Special offers</p>
                <h2 className="display mt-5 text-[clamp(1.8rem,4vw,2.6rem)] text-[var(--color-chalk)]">
                  Reduced this month
                </h2>
              </div>
              <Link href="/special-offers" className="link-quiet">
                All offers
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
              {onOffer.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---- Testimonials -------------------------------------------- */}
      <section className="band-bone border-y border-[var(--color-rule)] py-16 md:py-24">
        <div className="shell">
          <div className="sec-head mb-10">
            <div>
              <p className="eyebrow">Testimonials</p>
              <h2 className="display mt-5 text-[clamp(1.9rem,4.5vw,2.9rem)]">
                What our customers say
              </h2>
            </div>
            <Link href="/testimonials" className="link-quiet">
              Read more
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.slice(0, 3).map((t) => (
              <figure
                key={t.name}
                className="border border-[var(--color-rule)] bg-[var(--color-paper)] p-7"
              >
                <div className="text-[0.9rem] tracking-[0.2em] text-[var(--color-gold)]">
                  {"★".repeat(t.stars)}
                </div>
                <blockquote className="display mt-5 text-[1.1rem] leading-snug">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="micro mt-5">
                  {t.name} — {t.city}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Closing -------------------------------------------------- */}
      <section className="shell py-20 text-center md:py-28">
        <p className="eyebrow">{BRAND.strapline}</p>
        <h2 className="display mx-auto mt-6 max-w-2xl text-[clamp(2rem,5.5vw,3.6rem)]">
          Find your next favourite timepiece.
        </h2>
        <p className="lede mx-auto mt-5 max-w-md">
          Browse online at any hour, or send us a message and we will help you
          choose. Delivery anywhere in South Africa.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn" data-variant="dark" data-size="lg">
            Shop now
          </Link>
          <Link href="/contact" className="btn" data-size="lg">
            Contact us
          </Link>
        </div>
      </section>
    </main>
  );
}
