"use client";

import { useState } from "react";
import { submitEnquiry } from "@/lib/shop";

/**
 * Enquiry form.
 *
 * Validation runs on submit rather than on every keystroke: validating as
 * someone types tells them their email is invalid when they have typed three
 * characters of it, which is noise, not help. Once a field has been
 * corrected its error clears on change.
 */

interface Errors {
  name?: string;
  email?: string;
  message?: string;
}

const SUBJECTS = [
  "Book a viewing",
  "Ask about a reference",
  "Servicing or repair",
  "Order or delivery",
  "Something else",
];

export function ContactForm() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    subject: SUBJECTS[0],
    message: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">(
    "idle",
  );
  const [failure, setFailure] = useState("");

  function set(key: keyof typeof values, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key as keyof Errors]) {
      setErrors((e) => ({ ...e, [key]: undefined }));
    }
  }

  function validate(): Errors {
    const e: Errors = {};
    if (!values.name.trim()) e.name = "We need a name to reply to.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email.trim())) {
      e.email = "That does not look like an email address.";
    }
    if (values.message.trim().length < 10) {
      e.message = "A little more detail will get you a better answer.";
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
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim() || undefined,
      message: `[${values.subject}]\n\n${values.message.trim()}`,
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
      <div className="border border-rule p-10">
        <div className="micro text-gold-dim">Message sent</div>
        <h2 className="display mt-5 text-[2rem] text-charcoal">
          Thank you — we have it.
        </h2>
        <p className="lede mt-5">
          Someone will come back to you on the same working day. If it is
          urgent, the phone is faster than email.
        </p>
        <button
          onClick={() => {
            setValues({
              name: "",
              email: "",
              phone: "",
              subject: SUBJECTS[0],
              message: "",
            });
            setState("idle");
          }}
          className="btn mt-8"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="field">
          <span>Name</span>
          <input
            className="input"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={Boolean(errors.name)}
            autoComplete="name"
          />
          {errors.name && <span className="err">{errors.name}</span>}
        </label>

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            className="input"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            aria-invalid={Boolean(errors.email)}
            autoComplete="email"
            placeholder="you@example.co.za"
          />
          {errors.email && <span className="err">{errors.email}</span>}
        </label>

        <label className="field">
          <span>Phone (optional)</span>
          <input
            type="tel"
            className="input"
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
            autoComplete="tel"
            placeholder="082 000 0000"
          />
        </label>

        <label className="field">
          <span>Subject</span>
          <select
            className="input"
            value={values.subject}
            onChange={(e) => set("subject", e.target.value)}
          >
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="field mt-6">
        <span>Message</span>
        <textarea
          className="input"
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          aria-invalid={Boolean(errors.message)}
          placeholder="What can we help with?"
        />
        {errors.message && <span className="err">{errors.message}</span>}
      </label>

      {state === "error" && <p className="err mt-5">{failure}</p>}

      <button
        type="submit"
        disabled={state === "busy"}
        className="btn mt-8"
        data-variant="dark"
      >
        {state === "busy" ? "Sending…" : "Send message"}
      </button>

      <p className="mt-5 text-[0.74rem] leading-relaxed text-ash">
        Enquiries are not connected to a mailbox in this build — the form
        validates and calls the data layer, and{" "}
        <code className="text-charcoal">submitEnquiry()</code> writes to the
        Supabase <code className="text-charcoal">enquiries</code> table once the
        backend is switched on.
      </p>
    </form>
  );
}
