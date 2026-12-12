"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/lib/shop/cart";
import { formatPrice, shippingFor } from "@/lib/shop/format";
import {
  DELIVERY_OPTIONS,
  PAYMENT_METHODS,
  PROVINCES,
  validateAddress,
  type DeliveryId,
  type FieldErrors,
  type Order,
  type PaymentMethodId,
  type Province,
  type ShippingAddress,
} from "@/lib/shop/orders";

/**
 * Checkout.
 *
 * Three steps on one page rather than three routes: the customer can see
 * how far through they are, going back does not refetch anything, and a
 * mistyped postal code on step one does not cost a page load to fix.
 *
 * The totals shown here are advisory. The server reprices the whole cart
 * from the catalogue when the order is placed, so nothing the customer or
 * their devtools can reach decides what they pay.
 */

type Step = 1 | 2 | 3;

const STEPS: { n: Step; label: string }[] = [
  { n: 1, label: "Your details" },
  { n: 2, label: "Delivery" },
  { n: 3, label: "Payment" },
];

const EMPTY: ShippingAddress = {
  recipient: "",
  email: "",
  phone: "",
  line1: "",
  line2: "",
  suburb: "",
  city: "",
  province: "Gauteng",
  postalCode: "",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { lines, totals, ready, clear } = useCart();

  const [step, setStep] = useState<Step>(1);
  const [address, setAddress] = useState<ShippingAddress>(EMPTY);
  const [delivery, setDelivery] = useState<DeliveryId>("standard");
  const [payment, setPayment] = useState<PaymentMethodId>("eft");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState("");
  const [placing, setPlacing] = useState(false);

  // An empty bag at checkout means they got here by URL or finished an
  // order in another tab. Send them somewhere useful rather than showing
  // an empty form.
  useEffect(() => {
    if (ready && lines.length === 0 && !placing) {
      router.replace("/cart");
    }
  }, [ready, lines.length, placing, router]);

  const shippingCents = useMemo(() => {
    if (delivery === "collect") return 0;
    if (shippingFor(totals.subtotalCents) === 0) return 0;
    return DELIVERY_OPTIONS.find((d) => d.id === delivery)?.cents ?? 0;
  }, [delivery, totals.subtotalCents]);

  const grandTotal = totals.subtotalCents + shippingCents;
  const vat = Math.round((grandTotal * 15) / 115);

  function set<K extends keyof ShippingAddress>(
    key: K,
    value: ShippingAddress[K],
  ) {
    setAddress((a) => ({ ...a, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function goToDelivery() {
    // Only the contact fields are required to move on; the postal address
    // is validated against the delivery method on the next step.
    const found = validateAddress(address, "collect");
    setErrors(found);
    if (Object.keys(found).length === 0) setStep(2);
  }

  function goToPayment() {
    const found = validateAddress(address, delivery);
    setErrors(found);
    if (Object.keys(found).length === 0) setStep(3);
  }

  async function placeOrder() {
    setPlacing(true);
    setFailure("");

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({
            variantId: l.variantId,
            quantity: l.quantity,
          })),
          address,
          deliveryMethod: delivery,
          paymentMethod: payment,
          notes,
        }),
      });

      const data: { order?: Order; error?: string; fieldErrors?: FieldErrors } =
        await res.json();

      if (!res.ok || !data.order) {
        setFailure(data.error ?? "Something went wrong placing the order.");
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
          setStep(1);
        }
        setPlacing(false);
        return;
      }

      // The confirmation page is a client route with no database behind it
      // in dummy mode, so the order travels in sessionStorage. With a real
      // backend it would be fetched by order number instead.
      try {
        sessionStorage.setItem(
          `tpe.order.${data.order.orderNumber}`,
          JSON.stringify(data.order),
        );
      } catch {
        // Private window. The confirmation page handles a missing order.
      }

      clear();
      router.push(`/order/${data.order.orderNumber}`);
    } catch {
      setFailure("Could not reach the server. Check your connection.");
      setPlacing(false);
    }
  }

  if (!ready || lines.length === 0) {
    return (
      <main className="shop-page">
        <div className="wrap pb-24">
          <div className="h-64" aria-hidden />
        </div>
      </main>
    );
  }

  return (
    <main className="shop-page">
      <div className="wrap pb-24">
        <header className="py-10 sm:py-12">
          <p className="eyebrow">Checkout</p>
          <h1 className="display mt-5 text-[clamp(2.2rem,5.5vw,3.6rem)] text-paper">
            Almost yours.
          </h1>

          <div className="steps mt-8">
            {STEPS.map((s, i) => (
              <span key={s.n} className="flex items-center gap-3">
                <button
                  className="step"
                  data-state={
                    step === s.n ? "current" : step > s.n ? "done" : "todo"
                  }
                  onClick={() => step > s.n && setStep(s.n)}
                  disabled={step <= s.n}
                >
                  <span className="step-n">{step > s.n ? "✓" : s.n}</span>
                  {s.label}
                </button>
                {i < STEPS.length - 1 && <span className="step-sep" />}
              </span>
            ))}
          </div>
        </header>

        <div className="grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          <section>
            {/* ---- Step 1 — details ------------------------------- */}
            {step === 1 && (
              <div>
                <h2 className="display text-[1.7rem] text-paper">
                  Who are we sending it to?
                </h2>

                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                  <label className="field sm:col-span-2">
                    <span>Full name</span>
                    <input
                      className="input"
                      autoComplete="name"
                      value={address.recipient}
                      onChange={(e) => set("recipient", e.target.value)}
                      aria-invalid={Boolean(errors.recipient)}
                    />
                    {errors.recipient && (
                      <span className="err">{errors.recipient}</span>
                    )}
                  </label>

                  <label className="field">
                    <span>Email</span>
                    <input
                      type="email"
                      className="input"
                      autoComplete="email"
                      placeholder="you@example.co.za"
                      value={address.email}
                      onChange={(e) => set("email", e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                    />
                    {errors.email && (
                      <span className="err">{errors.email}</span>
                    )}
                  </label>

                  <label className="field">
                    <span>Mobile</span>
                    <input
                      type="tel"
                      className="input"
                      autoComplete="tel"
                      placeholder="082 000 0000"
                      value={address.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      aria-invalid={Boolean(errors.phone)}
                    />
                    {errors.phone && (
                      <span className="err">{errors.phone}</span>
                    )}
                  </label>
                </div>

                <p className="mt-6 text-[0.78rem] leading-relaxed text-mute">
                  The courier needs a mobile number — insured deliveries
                  require a signature and they call ahead.
                </p>

                <button
                  className="btn mt-9"
                  data-variant="solid"
                  onClick={goToDelivery}
                >
                  Continue to delivery
                </button>
              </div>
            )}

            {/* ---- Step 2 — delivery ------------------------------ */}
            {step === 2 && (
              <div>
                <h2 className="display text-[1.7rem] text-paper">
                  How should it reach you?
                </h2>

                <div className="mt-8 space-y-3">
                  {DELIVERY_OPTIONS.map((d) => {
                    const free =
                      d.id !== "collect" &&
                      shippingFor(totals.subtotalCents) === 0;
                    return (
                      <button
                        key={d.id}
                        onClick={() => setDelivery(d.id)}
                        className="flex w-full items-start justify-between gap-5 border p-5 text-left transition-colors"
                        style={{
                          borderColor:
                            delivery === d.id
                              ? "var(--color-brass)"
                              : "var(--color-line)",
                        }}
                      >
                        <span>
                          <span
                            className="block text-[0.95rem]"
                            style={{
                              color:
                                delivery === d.id
                                  ? "var(--color-brass)"
                                  : "var(--color-paper)",
                            }}
                          >
                            {d.label}
                          </span>
                          <span className="mt-1.5 block text-[0.8rem] leading-relaxed text-mute">
                            {d.detail}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[0.84rem]">
                          {d.cents === 0 || free
                            ? "Free"
                            : formatPrice(d.cents)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {delivery !== "collect" && (
                  <div className="mt-10">
                    <h3 className="micro">Delivery address</h3>
                    <div className="mt-5 grid gap-6 sm:grid-cols-2">
                      <label className="field sm:col-span-2">
                        <span>Street address</span>
                        <input
                          className="input"
                          autoComplete="address-line1"
                          placeholder="14 Keyes Avenue"
                          value={address.line1}
                          onChange={(e) => set("line1", e.target.value)}
                          aria-invalid={Boolean(errors.line1)}
                        />
                        {errors.line1 && (
                          <span className="err">{errors.line1}</span>
                        )}
                      </label>

                      <label className="field sm:col-span-2">
                        <span>Complex, unit or floor (optional)</span>
                        <input
                          className="input"
                          autoComplete="address-line2"
                          value={address.line2 ?? ""}
                          onChange={(e) => set("line2", e.target.value)}
                        />
                      </label>

                      <label className="field">
                        <span>Suburb</span>
                        <input
                          className="input"
                          value={address.suburb ?? ""}
                          onChange={(e) => set("suburb", e.target.value)}
                        />
                      </label>

                      <label className="field">
                        <span>City</span>
                        <input
                          className="input"
                          autoComplete="address-level2"
                          value={address.city}
                          onChange={(e) => set("city", e.target.value)}
                          aria-invalid={Boolean(errors.city)}
                        />
                        {errors.city && (
                          <span className="err">{errors.city}</span>
                        )}
                      </label>

                      <label className="field">
                        <span>Province</span>
                        <select
                          className="input"
                          value={address.province}
                          onChange={(e) =>
                            set("province", e.target.value as Province)
                          }
                        >
                          {PROVINCES.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="field">
                        <span>Postal code</span>
                        <input
                          className="input"
                          inputMode="numeric"
                          maxLength={4}
                          autoComplete="postal-code"
                          placeholder="2196"
                          value={address.postalCode}
                          onChange={(e) => set("postalCode", e.target.value)}
                          aria-invalid={Boolean(errors.postalCode)}
                        />
                        {errors.postalCode && (
                          <span className="err">{errors.postalCode}</span>
                        )}
                      </label>
                    </div>
                  </div>
                )}

                <label className="field mt-8">
                  <span>Delivery notes (optional)</span>
                  <textarea
                    className="input"
                    style={{ minHeight: "5rem" }}
                    placeholder="Gate code, best time to deliver, gift message…"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </label>

                <div className="mt-9 flex flex-wrap gap-4">
                  <button className="btn" onClick={() => setStep(1)}>
                    Back
                  </button>
                  <button
                    className="btn"
                    data-variant="solid"
                    onClick={goToPayment}
                  >
                    Continue to payment
                  </button>
                </div>
              </div>
            )}

            {/* ---- Step 3 — payment and review -------------------- */}
            {step === 3 && (
              <div>
                <h2 className="display text-[1.7rem] text-paper">
                  How would you like to pay?
                </h2>

                <div className="mt-8 space-y-3">
                  {PAYMENT_METHODS.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setPayment(m.id)}
                      className="flex w-full items-start gap-4 border p-5 text-left transition-colors"
                      style={{
                        borderColor:
                          payment === m.id
                            ? "var(--color-brass)"
                            : "var(--color-line)",
                      }}
                    >
                      <span>
                        <span
                          className="block text-[0.95rem]"
                          style={{
                            color:
                              payment === m.id
                                ? "var(--color-brass)"
                                : "var(--color-paper)",
                          }}
                        >
                          {m.label}
                        </span>
                        <span className="mt-1.5 block text-[0.8rem] leading-relaxed text-mute">
                          {m.detail}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>

                <div className="mt-10 border border-line p-6">
                  <div className="micro">Sending to</div>
                  <p className="mt-3 text-[0.9rem] leading-relaxed text-soft">
                    {address.recipient}
                    <br />
                    {delivery === "collect" ? (
                      <>Collecting from the workshop in Sandton</>
                    ) : (
                      <>
                        {address.line1}
                        {address.line2 && (
                          <>
                            <br />
                            {address.line2}
                          </>
                        )}
                        <br />
                        {[address.suburb, address.city]
                          .filter(Boolean)
                          .join(", ")}{" "}
                        {address.postalCode}
                        <br />
                        {address.province}
                      </>
                    )}
                    <br />
                    {address.email} · {address.phone}
                  </p>
                  <button
                    className="link-quiet mt-5 inline-block"
                    onClick={() => setStep(1)}
                  >
                    Change
                  </button>
                </div>

                {failure && <p className="err mt-6">{failure}</p>}

                <div className="mt-9 flex flex-wrap gap-4">
                  <button
                    className="btn"
                    onClick={() => setStep(2)}
                    disabled={placing}
                  >
                    Back
                  </button>
                  <button
                    className="btn flex-1"
                    data-variant="solid"
                    onClick={placeOrder}
                    disabled={placing}
                  >
                    {placing
                      ? "Placing order…"
                      : `Place order · ${formatPrice(grandTotal)}`}
                  </button>
                </div>

                <p className="mt-5 text-[0.74rem] leading-relaxed text-mute/80">
                  No payment gateway is connected in this build, so no money
                  moves and the order is marked paid immediately. Wiring
                  PayFast means redirecting here and marking the order paid
                  from the gateway&rsquo;s webhook — never on the
                  customer&rsquo;s return.
                </p>
              </div>
            )}
          </section>

          {/* ---- Summary ------------------------------------------ */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="border border-line p-7">
              <div className="micro">
                {totals.itemCount}{" "}
                {totals.itemCount === 1 ? "watch" : "watches"}
              </div>

              <ul className="mt-6 space-y-5">
                {lines.map((l) => (
                  <li key={l.variantId} className="flex gap-4">
                    <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-ink">
                      {l.product.primaryImage && (
                        <Image
                          src={l.product.primaryImage}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-3">
                        <span className="display text-[1rem] text-paper">
                          {l.product.name}
                        </span>
                        <span className="shrink-0 font-mono text-[0.78rem]">
                          {formatPrice(l.lineTotalCents)}
                        </span>
                      </div>
                      {l.variantLabel && (
                        <p className="mt-1 text-[0.72rem] text-mute">
                          {l.variantLabel}
                        </p>
                      )}
                      <p className="mt-1 text-[0.72rem] text-mute">
                        Qty {l.quantity}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="rule my-6 w-full" />

              <dl className="space-y-2.5 text-[0.84rem]">
                <div className="flex justify-between">
                  <dt className="text-mute">Subtotal</dt>
                  <dd className="font-mono">
                    {formatPrice(totals.subtotalCents)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-mute">Delivery</dt>
                  <dd className="font-mono">
                    {shippingCents === 0
                      ? "Complimentary"
                      : formatPrice(shippingCents)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-line pt-3 text-[0.98rem]">
                  <dt>Total</dt>
                  <dd className="font-mono text-paper">
                    {formatPrice(grandTotal)}
                  </dd>
                </div>
              </dl>

              <p className="mt-3 text-[0.72rem] text-mute/80">
                Includes {formatPrice(vat)} VAT at 15%.
              </p>

              <Link href="/cart" className="link-quiet mt-6 inline-block">
                Edit bag
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
