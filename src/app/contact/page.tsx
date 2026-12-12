import type { Metadata } from "next";
import { BRAND, whatsappLink } from "@/lib/shop/brand";
import { ContactForm } from "@/components/shop/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Questions about watches, gift sets, availability or your order? Contact TPE Timepieces in Kempton Park by phone, email or WhatsApp.",
};

export default function ContactPage() {
  return (
    <main className="page">
      <div className="shell pb-20">
        <header className="max-w-2xl py-10 md:py-14">
          <p className="eyebrow">Contact us</p>
          <h1 className="display mt-5 text-[clamp(2.3rem,6vw,3.8rem)]">
            We are here to assist.
          </h1>
          <p className="lede mt-6 text-[1.05rem]">
            Have a question about our watches, gift sets, product availability
            or your order? Our team is here to help.
          </p>
        </header>

        <div className="grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <ContactForm />

          <aside className="space-y-8">
            <div className="border border-[var(--color-rule)] bg-[var(--color-bone)] p-7">
              <div className="micro">Reach us directly</div>

              <dl className="mt-5 space-y-5 text-[0.92rem]">
                <div>
                  <dt className="micro">WhatsApp — fastest</dt>
                  <dd className="mt-1.5">
                    <a
                      href={whatsappLink(
                        `Good day ${BRAND.name}, I have a question.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--color-slate)] underline hover:text-[var(--color-charcoal)]"
                    >
                      {BRAND.whatsapp}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="micro">Telephone</dt>
                  <dd className="mt-1.5">
                    <a
                      href={`tel:${BRAND.phoneIntl}`}
                      className="text-[var(--color-slate)] underline hover:text-[var(--color-charcoal)]"
                    >
                      {BRAND.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="micro">Email</dt>
                  <dd className="mt-1.5">
                    <a
                      href={`mailto:${BRAND.email}`}
                      className="break-all text-[var(--color-slate)] underline hover:text-[var(--color-charcoal)]"
                    >
                      {BRAND.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="micro">Where we are</dt>
                  <dd className="mt-1.5 leading-relaxed text-[var(--color-slate)]">
                    {BRAND.address.suburb}, {BRAND.address.city}
                    <br />
                    {BRAND.address.province}, {BRAND.address.country}
                  </dd>
                </div>
              </dl>

              <a
                href={whatsappLink(
                  `Good day ${BRAND.name}, I have a question.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn mt-7 w-full"
                data-variant="whatsapp"
              >
                Message us on WhatsApp
              </a>
            </div>

            <div>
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

            <p className="text-[0.85rem] leading-relaxed text-[var(--color-slate)]">
              We look forward to helping you find your next favourite
              timepiece.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
