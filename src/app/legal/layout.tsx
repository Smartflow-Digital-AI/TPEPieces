import Link from "next/link";
import { BRAND } from "@/lib/shop/brand";

const PAGES = [
  { label: "Terms & conditions", href: "/legal/terms" },
  { label: "Privacy policy", href: "/legal/privacy" },
  { label: "Shipping & delivery", href: "/legal/shipping" },
  { label: "Returns & refunds", href: "/legal/returns" },
  { label: "Warranty", href: "/legal/warranty" },
  { label: "Payment", href: "/legal/payment" },
];

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="page">
      <div className="shell pb-20">
        <div className="grid gap-12 py-10 md:py-14 lg:grid-cols-[1fr_3fr] lg:gap-20">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="micro">Policies</div>
            <nav className="mt-5 flex flex-col gap-2.5">
              {PAGES.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  className="text-[0.88rem] text-[var(--color-slate)] transition-colors hover:text-[var(--color-charcoal)]"
                >
                  {p.label}
                </Link>
              ))}
            </nav>

            <div className="my-7 h-px bg-[var(--color-rule)]" />

            <p className="text-[0.78rem] leading-relaxed text-[var(--color-ash)]">
              {BRAND.legalName}
              <br />
              {BRAND.address.suburb}, {BRAND.address.city}
              <br />
              {BRAND.phone}
            </p>
          </aside>

          <article className="prose max-w-2xl">
            <div className="mb-10 border border-[var(--color-gold)] bg-[var(--color-bone)] px-5 py-4">
              <p className="!mb-0 !text-[0.82rem]">
                <strong>Draft for review.</strong> This is demonstration text,
                not legal advice and not a reviewed policy. The brief requires
                all policies to be finalised before launch — have an attorney
                check them. The CPA, ECT Act and POPIA all carry penalties for
                getting this wrong.
              </p>
            </div>
            {children}
          </article>
        </div>
      </div>
    </main>
  );
}
