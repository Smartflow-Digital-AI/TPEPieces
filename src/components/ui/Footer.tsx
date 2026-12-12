import Image from "next/image";
import Link from "next/link";
import { BRAND, PAYMENT_METHODS_COPY, SHIPPING_COPY } from "@/lib/shop/brand";
import { Newsletter } from "./Newsletter";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "All watches", href: "/shop" },
      { label: "Men's collection", href: "/shop/mens" },
      { label: "Women's collection", href: "/shop/womens" },
      { label: "Premium collection", href: "/shop/premium" },
      { label: "Couples' collection", href: "/shop/couples" },
      { label: "Gift sets & combos", href: "/shop/gift-sets" },
      { label: "Special offers", href: "/special-offers" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Contact us", href: "/contact" },
      { label: "FAQ", href: "/faq" },
      { label: "Track an order", href: "/orders" },
      { label: "Returns & warranty", href: "/legal/returns" },
      { label: "Bulk order quote", href: "/quote" },
      { label: "Wishlist", href: "/wishlist" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Testimonials", href: "/testimonials" },
      { label: "Terms & conditions", href: "/legal/terms" },
      { label: "Privacy policy", href: "/legal/privacy" },
      { label: "Shipping policy", href: "/legal/shipping" },
      { label: "Payment policy", href: "/legal/payment" },
    ],
  },
];

export function Footer() {
  const social = BRAND.social.filter((s) => s.href);

  return (
    <footer className="band-dark border-t border-[var(--color-rule-dark)]">
      {/* Service promises */}
      <div className="border-b border-[var(--color-rule-dark)]">
        <div className="shell grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { h: "Nationwide delivery", p: SHIPPING_COPY.lead },
            { h: "Free over R 1 500", p: SHIPPING_COPY.free },
            { h: "7-day returns", p: SHIPPING_COPY.returns },
            { h: "12-month warranty", p: SHIPPING_COPY.warranty },
          ].map((item) => (
            <div key={item.h}>
              <div className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[var(--color-gold)]">
                {item.h}
              </div>
              <p className="mt-2 text-[0.82rem] leading-relaxed text-[var(--color-dim)]">
                {item.p}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="shell py-14">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2.2fr]">
          <div>
            <div className="flex items-center gap-3">
              <Image
                src="/brand/tpe-logo.png"
                alt=""
                width={56}
                height={56}
                className="h-14 w-14 object-cover"
              />
              <div>
                <div className="display text-[1.3rem] leading-none tracking-[0.1em] text-[var(--color-gold)]">
                  TPE
                </div>
                <div className="mt-1 text-[0.58rem] font-medium uppercase leading-none tracking-[0.3em] text-[var(--color-dim)]">
                  Timepieces
                </div>
              </div>
            </div>

            <p className="mt-6 max-w-xs text-[0.88rem] leading-relaxed text-[var(--color-smoke)]">
              {BRAND.tagline} Stylish, elegant and affordable watches for men
              and women.
            </p>

            <address className="mt-7 space-y-1.5 not-italic text-[0.85rem] leading-relaxed text-[var(--color-smoke)]">
              <div>
                {BRAND.address.suburb}, {BRAND.address.city}
              </div>
              <div className="text-[var(--color-dim)]">
                {BRAND.address.province}, {BRAND.address.country}
              </div>
              <div className="pt-2">
                <a
                  href={`tel:${BRAND.phoneIntl}`}
                  className="transition-colors hover:text-[var(--color-gold)]"
                >
                  {BRAND.phone}
                </a>
              </div>
              <div>
                <a
                  href={`mailto:${BRAND.email}`}
                  className="break-all transition-colors hover:text-[var(--color-gold)]"
                >
                  {BRAND.email}
                </a>
              </div>
            </address>

            {social.length > 0 && (
              <div className="mt-7 flex gap-6">
                {social.map((s) => (
                  <a
                    key={s.label}
                    href={s.href!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="micro transition-colors hover:text-[var(--color-gold)]"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <div className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[var(--color-chalk)]">
                  {col.title}
                </div>
                <ul className="mt-5 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="text-[0.85rem] text-[var(--color-smoke)] transition-colors hover:text-[var(--color-gold)]"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 h-px bg-[var(--color-rule-dark)]" />

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_2.2fr]">
          <Newsletter />

          <div>
            <div className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[var(--color-chalk)]">
              Business hours
            </div>
            <dl className="mt-5 grid gap-2 sm:grid-cols-2">
              {BRAND.hours.map((h) => (
                <div key={h.days} className="flex justify-between gap-4 sm:block">
                  <dt className="text-[0.82rem] text-[var(--color-smoke)]">
                    {h.days}
                  </dt>
                  <dd className="text-[0.82rem] text-[var(--color-dim)]">
                    {h.time}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-7 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[var(--color-chalk)]">
              Payment methods
            </div>
            <p className="mt-3 text-[0.82rem] leading-relaxed text-[var(--color-dim)]">
              {PAYMENT_METHODS_COPY.join(" · ")}
            </p>
          </div>
        </div>

        <div className="mt-12 h-px bg-[var(--color-rule-dark)]" />

        <div className="mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="micro">
            © {new Date().getFullYear()} {BRAND.legalName}
          </div>
          <div className="micro">{BRAND.strapline}</div>
        </div>

        {/* Supplier details. The ECT Act requires these on a trading site;
            the brief marks several "to be confirmed", so each is rendered
            only once it exists rather than shown as a placeholder. */}
        {(BRAND.registration || BRAND.vatNumber) && (
          <p className="mt-6 text-[0.7rem] text-[var(--color-dim)]">
            {BRAND.registration && `Reg. ${BRAND.registration}`}
            {BRAND.registration && BRAND.vatNumber && " · "}
            {BRAND.vatNumber && `VAT ${BRAND.vatNumber}`}
          </p>
        )}

        <p className="mt-4 max-w-3xl text-[0.7rem] leading-relaxed text-[var(--color-dim)]">
          All prices in South African Rand and include VAT where applicable.
          Product specifications are published only once verified with the
          supplier. Watch brands shown are the property of their respective
          owners.
        </p>
      </div>
    </footer>
  );
}
