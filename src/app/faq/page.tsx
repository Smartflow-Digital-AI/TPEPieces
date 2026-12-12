import type { Metadata } from "next";
import Link from "next/link";
import { BRAND, whatsappLink } from "@/lib/shop/brand";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers on delivery, payment, returns, warranty, sizing and stock at TPE Timepieces.",
};

const GROUPS = [
  {
    title: "Ordering",
    items: [
      {
        q: "How do I place an order?",
        a: "Browse the collections, choose a watch, then either add it to your cart and check out, or send us a WhatsApp enquiry and we will take it from there. Both reach the same people.",
      },
      {
        q: "Can I order without using the website?",
        a: `Yes. Message ${BRAND.whatsapp} or call ${BRAND.phone} during business hours and we will arrange the order, payment and delivery with you directly.`,
      },
      {
        q: "Do I need an account?",
        a: "No. You can check out as a guest. You will get an order number and a confirmation by email either way.",
      },
      {
        q: "Can I order several watches for a business or event?",
        a: "Yes — request a quote for bulk orders and we will come back with pricing. Ten or more units is usually where the discount starts to matter.",
      },
    ],
  },
  {
    title: "Payment",
    items: [
      {
        q: "What payment methods do you accept?",
        a: "EFT, debit and credit cards, PayFast, Instant EFT and Payflex. Some of these are still being set up — the checkout shows only what is live right now.",
      },
      {
        q: "Is it safe to pay on the website?",
        a: "Card details go directly to the payment gateway and never reach our servers. We receive a payment reference and a yes or no, nothing more.",
      },
      {
        q: "Do your prices include VAT?",
        a: "Prices shown are what you pay, with VAT included where it applies. Delivery is added at checkout unless your order qualifies for free delivery.",
      },
    ],
  },
  {
    title: "Delivery",
    items: [
      {
        q: "Where do you deliver?",
        a: "Anywhere in South Africa by courier. Delivery takes 2 to 4 working days to most areas; outlying areas can take a little longer.",
      },
      {
        q: "How much is delivery?",
        a: "R 99 nationwide, and free on orders over R 1 500.",
      },
      {
        q: "Can I collect instead?",
        a: `Yes, from ${BRAND.address.suburb}, ${BRAND.address.city}, by arrangement. Choose collection at checkout and we will call you to set a time.`,
      },
      {
        q: "Will I get a tracking number?",
        a: "Yes, by email and SMS once your order leaves us.",
      },
    ],
  },
  {
    title: "Returns & warranty",
    items: [
      {
        q: "Can I return a watch?",
        a: "Yes. You have 7 days from delivery to return an unworn watch in its original packaging. If it is faulty, the Consumer Protection Act gives you six months and the choice of a repair, replacement or refund.",
      },
      {
        q: "What does the warranty cover?",
        a: "Twelve months on the movement from the date of delivery, covering defects in materials and workmanship. It does not cover accidental damage, water damage, or normal wear to straps and glass.",
      },
      {
        q: "My watch is running fast or slow. Is that a fault?",
        a: "Not necessarily. Quartz watches hold time very closely; mechanical watches drift by design, often several seconds a day. Get in touch and we will tell you whether yours is within tolerance.",
      },
    ],
  },
  {
    title: "Products",
    items: [
      {
        q: "Why do some specifications say 'to be confirmed'?",
        a: "Because we would rather leave a figure out than publish one we have not verified with the supplier. If you need a measurement before ordering, ask us and we will confirm it.",
      },
      {
        q: "Are the watches new?",
        a: "Yes. Every watch is new and unworn, supplied in its original packaging.",
      },
      {
        q: "Will it fit my wrist?",
        a: "Most straps fit roughly 15 to 21 cm. Leather straps can be adjusted by the buckle; bracelets can have links removed. Tell us your wrist measurement and we will advise before you order.",
      },
      {
        q: "Can I change the strap?",
        a: "On most models, yes. Check the band width in the specification and match it to the strap you want.",
      },
    ],
  },
];

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: GROUPS.flatMap((g) =>
      g.items.map((i) => ({
        "@type": "Question",
        name: i.q,
        acceptedAnswer: { "@type": "Answer", text: i.a },
      })),
    ),
  };

  return (
    <main className="page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="shell pb-20">
        <header className="max-w-2xl py-10 md:py-14">
          <p className="eyebrow">Frequently asked</p>
          <h1 className="display mt-5 text-[clamp(2.3rem,6vw,3.8rem)]">
            Questions, answered.
          </h1>
          <p className="lede mt-6">
            If yours is not here, message us on WhatsApp — it is the fastest
            way to reach a person.
          </p>
        </header>

        <div className="grid gap-12 lg:grid-cols-[1fr_2.2fr] lg:gap-20">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <nav className="flex flex-col gap-2.5">
              {GROUPS.map((g) => (
                <a
                  key={g.title}
                  href={`#${g.title.toLowerCase().replace(/[^a-z]+/g, "-")}`}
                  className="text-[0.88rem] text-[var(--color-slate)] transition-colors hover:text-[var(--color-charcoal)]"
                >
                  {g.title}
                </a>
              ))}
            </nav>

            <div className="mt-8 border border-[var(--color-rule)] p-6">
              <div className="micro">Still stuck?</div>
              <p className="mt-2.5 text-[0.85rem] leading-relaxed text-[var(--color-slate)]">
                We answer WhatsApp during business hours, usually within the
                hour.
              </p>
              <a
                href={whatsappLink(
                  `Good day ${BRAND.name}, I have a question.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn mt-5 w-full"
                data-variant="whatsapp"
                data-size="sm"
              >
                WhatsApp us
              </a>
              <Link href="/contact" className="btn mt-2.5 w-full" data-size="sm">
                Contact form
              </Link>
            </div>
          </aside>

          <div>
            {GROUPS.map((g) => (
              <section
                key={g.title}
                id={g.title.toLowerCase().replace(/[^a-z]+/g, "-")}
                className="mb-12 scroll-mt-28"
              >
                <h2 className="display mb-2 text-[1.5rem]">{g.title}</h2>
                {g.items.map((item) => (
                  <details key={item.q} className="faq">
                    <summary>{item.q}</summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
