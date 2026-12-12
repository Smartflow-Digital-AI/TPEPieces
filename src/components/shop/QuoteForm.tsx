"use client";

import { useState } from "react";
import { submitEnquiry } from "@/lib/shop";
import { BRAND, whatsappLink } from "@/lib/shop/brand";

/**
 * Bulk order quote request.
 *
 * Validation runs on submit, not on every keystroke — telling someone their
 * email is invalid when they have typed three characters of it is noise,
 * not help. Errors clear as each field is corrected.
 */

interface Errors {
  name?: string;
  email?: string;
  quantity?: string;
  details?: string;
}

const PURPOSES = [
  "Corporate gifts",
  "Staff awards or long service",
  "Wedding party or groomsmen",
  "Event or conference",
  "Resale",
  "Other",
];

export function QuoteForm() {
  const [v, setV] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    purpose: PURPOSES[0],
    quantity: "",
    budget: "",
    deadline: "",
    details: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">(
    "idle",
  );
  const [failure, setFailure] = useState("");

  function set(key: keyof typeof v, value: string) {
    setV((prev) => ({ ...prev, [key]: value }));
    if (errors[key as keyof Errors]) {
      setErrors((e) => ({ ...e, [key]: undefined }));
    }
  }

  function validate(): Errors {
    const e: Errors = {};
    if (!v.name.trim()) e.name = "We need a name to reply to.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email.trim())) {
      e.email = "That does not look like an email address.";
    }
    const qty = Number(v.quantity);
    if (!v.quantity.trim() || !Number.isFinite(qty) || qty < 1) {
      e.quantity = "Roughly how many watches?";
    }
    if (v.details.trim().length < 10) {
      e.details = "A little more detail gets you a better quote.";
    }
    return e;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setState("busy");
    const res = await submitEnquiry({
      name: v.name.trim(),
      email: v.email.trim(),
      phone: v.phone.trim() || undefined,
      message: [
        "BULK ORDER QUOTE REQUEST",
        `Company: ${v.company.trim() || "—"}`,
        `Purpose: ${v.purpose}`,
        `Quantity: ${v.quantity}`,
        `Budget: ${v.budget.trim() || "not stated"}`,
        `Needed by: ${v.deadline.trim() || "not stated"}`,
        "",
        v.details.trim(),
      ].join("\n"),
    });

    if (res.ok) {
      setState("done");
    } else {
      setState("error");
      setFailure(res.error ?? "That did not send. Try again, or call us.");
    }
  }

  if (state === "done") {
    return (
      <div className="border border-[var(--color-rule)] p-10">
        <div className="eyebrow">Request received</div>
        <h2 className="display mt-4 text-[1.8rem]">Thank you.</h2>
        <p className="lede mt-4">
          We will come back to you within one working day with availability
          and pricing. If it is urgent, call {BRAND.phone}.
        </p>
        <a
          href={whatsappLink(
            `Good day ${BRAND.name}, I have just submitted a bulk order quote request.`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="btn mt-7"
          data-variant="whatsapp"
        >
          Follow up on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field">
          <span>Your name</span>
          <input
            className="input"
            autoComplete="name"
            value={v.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <span className="err">{errors.name}</span>}
        </label>

        <label className="field">
          <span>Company (optional)</span>
          <input
            className="input"
            autoComplete="organization"
            value={v.company}
            onChange={(e) => set("company", e.target.value)}
          />
        </label>

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            className="input"
            autoComplete="email"
            placeholder="you@example.co.za"
            value={v.email}
            onChange={(e) => set("email", e.target.value)}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <span className="err">{errors.email}</span>}
        </label>

        <label className="field">
          <span>Phone (optional)</span>
          <input
            type="tel"
            className="input"
            autoComplete="tel"
            placeholder="082 000 0000"
            value={v.phone}
            onChange={(e) => set("phone", e.target.value)}
          />
        </label>

        <label className="field">
          <span>Purpose</span>
          <select
            className="input"
            value={v.purpose}
            onChange={(e) => set("purpose", e.target.value)}
          >
            {PURPOSES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Quantity</span>
          <input
            className="input"
            inputMode="numeric"
            placeholder="e.g. 25"
            value={v.quantity}
            onChange={(e) => set("quantity", e.target.value)}
            aria-invalid={Boolean(errors.quantity)}
          />
          {errors.quantity && <span className="err">{errors.quantity}</span>}
        </label>

        <label className="field">
          <span>Budget per watch (optional)</span>
          <input
            className="input"
            placeholder="e.g. R 800 – R 1 200"
            value={v.budget}
            onChange={(e) => set("budget", e.target.value)}
          />
        </label>

        <label className="field">
          <span>Needed by (optional)</span>
          <input
            className="input"
            placeholder="e.g. mid-March"
            value={v.deadline}
            onChange={(e) => set("deadline", e.target.value)}
          />
        </label>
      </div>

      <label className="field mt-5">
        <span>What do you need?</span>
        <textarea
          className="input"
          placeholder="Which models or styles you have in mind, whether they need to match, engraving or packaging requirements, delivery address…"
          value={v.details}
          onChange={(e) => set("details", e.target.value)}
          aria-invalid={Boolean(errors.details)}
        />
        {errors.details && <span className="err">{errors.details}</span>}
      </label>

      {state === "error" && <p className="err mt-5">{failure}</p>}

      <button
        type="submit"
        disabled={state === "busy"}
        className="btn mt-7"
        data-variant="dark"
        data-size="lg"
      >
        {state === "busy" ? "Sending…" : "Request quote"}
      </button>

      <p className="mt-5 text-[0.75rem] leading-relaxed text-[var(--color-ash)]">
        This form is not yet connected to a mailbox. It validates and calls
        the data layer; <code>submitEnquiry()</code> writes to the Supabase{" "}
        <code>enquiries</code> table once the backend is switched on.
      </p>
    </form>
  );
}
