import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/shop/brand";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "TPE Corporation (Pty) Ltd is a watch retailer in Birchleigh, Kempton Park, specialising in stylish, elegant and affordable timepieces for men and women.",
};

export default function AboutPage() {
  return (
    <main className="page">
      <div className="shell pb-20">
        <header className="max-w-2xl py-10 md:py-14">
          <p className="eyebrow">About us</p>
          <h1 className="display mt-5 text-[clamp(2.3rem,6vw,3.8rem)]">
            A watch is more than an <em>accessory</em>.
          </h1>
          <p className="lede mt-6 text-[1.05rem]">
            It is a statement of personality, confidence, elegance and
            individuality.
          </p>
        </header>

        <div className="relative mb-16 aspect-[21/9] overflow-hidden bg-[var(--color-sand)]">
          <Image
            src="/products/aokulasic-engraved-1.jpg"
            alt="An engraved skeleton watch from the TPE collection"
            fill
            sizes="100vw"
            priority
            className="object-cover"
          />
        </div>

        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <article className="space-y-6 text-[0.98rem] leading-[1.8] text-[var(--color-slate)]">
            <p>
              At {BRAND.legalName}, we believe that a watch is more than just
              an accessory. Our passion for stylish timepieces inspired us to
              establish a business that makes sophisticated watches accessible
              without compromising on style and affordability.
            </p>
            <p>
              Our collection is carefully selected to accommodate different
              tastes, from classic and professional designs to bold,
              contemporary and luxury-inspired timepieces. Whether you are
              purchasing a watch for yourself, celebrating a special occasion
              or looking for the perfect gift, we aim to provide a convenient
              and enjoyable shopping experience.
            </p>
            <p>
              We trade from {BRAND.address.suburb} in {BRAND.address.city},
              and deliver throughout South Africa. You are welcome to order
              online at any hour, or to message us directly — a real person
              answers, and they have handled the watch you are asking about.
            </p>

            <h2 className="display pt-6 text-[1.6rem] text-[var(--color-charcoal)]">
              Our vision
            </h2>
            <p>
              To become a recognised and trusted watch retailer in South
              Africa, known for stylish timepieces, affordability and
              excellent customer service.
            </p>

            <h2 className="display pt-4 text-[1.6rem] text-[var(--color-charcoal)]">
              Our mission
            </h2>
            <p>
              To provide fashionable, carefully selected timepieces while
              delivering exceptional service, convenience and value for money.
            </p>

            <h2
              id="warranty"
              className="display scroll-mt-28 pt-4 text-[1.6rem] text-[var(--color-charcoal)]"
            >
              How we describe our watches
            </h2>
            <p>
              We publish a specification only once we have verified it with
              the supplier. Where a measurement is still being confirmed, the
              product page says so rather than showing a number we are not
              certain of. If you need a figure before you order, ask us and we
              will confirm it.
            </p>
          </article>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="border border-[var(--color-rule)] bg-[var(--color-bone)] p-7">
              <div className="micro">Core values</div>
              <ul className="mt-5 space-y-2.5">
                {[
                  "Customer satisfaction",
                  "Integrity",
                  "Transparency",
                  "Affordability",
                  "Elegance",
                  "Professionalism",
                  "Quality",
                  "Reliability",
                ].map((value) => (
                  <li
                    key={value}
                    className="flex items-baseline gap-2.5 text-[0.9rem] text-[var(--color-slate)]"
                  >
                    <span className="text-[var(--color-gold)]">—</span>
                    {value}
                  </li>
                ))}
              </ul>

              <div className="my-7 h-px bg-[var(--color-rule)]" />

              <div className="micro">Find us</div>
              <address className="mt-3.5 not-italic text-[0.9rem] leading-relaxed text-[var(--color-slate)]">
                {BRAND.address.suburb}
                <br />
                {BRAND.address.city}
                <br />
                {BRAND.address.province}, {BRAND.address.country}
              </address>

              <div className="mt-5 space-y-1.5 text-[0.9rem]">
                <div>
                  <a
                    href={`tel:${BRAND.phoneIntl}`}
                    className="text-[var(--color-slate)] underline hover:text-[var(--color-charcoal)]"
                  >
                    {BRAND.phone}
                  </a>
                </div>
                <div>
                  <a
                    href={`mailto:${BRAND.email}`}
                    className="break-all text-[var(--color-slate)] underline hover:text-[var(--color-charcoal)]"
                  >
                    {BRAND.email}
                  </a>
                </div>
              </div>

              <Link href="/shop" className="btn mt-7 w-full" data-variant="dark">
                See the collection
              </Link>
            </div>

            <div className="mt-7">
              <div className="micro">Business hours</div>
              <dl className="mt-3.5 space-y-1.5">
                {BRAND.hours.map((h) => (
                  <div
                    key={h.days}
                    className="flex justify-between gap-4 text-[0.85rem]"
                  >
                    <dt className="text-[var(--color-slate)]">{h.days}</dt>
                    <dd className="text-[var(--color-ash)]">{h.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
