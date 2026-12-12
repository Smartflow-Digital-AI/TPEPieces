import type { Metadata } from "next";
import { BRAND } from "@/lib/shop/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What personal information TPE Timepieces collects, why, how long we keep it, and your rights under POPIA.",
};

export default function PrivacyPage() {
  return (
    <>
      <p className="updated">Draft — 9 December 2026</p>
      <h1 className="display mt-3 text-[clamp(2rem,4.5vw,3rem)]">
        Privacy policy
      </h1>

      <p>
        This explains what we collect, why, and what you can make us do about
        it. It is written to meet the Protection of Personal Information Act
        4 of 2013 (POPIA).
      </p>

      <h2 id="responsible">Who is responsible</h2>
      <p>
        {BRAND.legalName} is the responsible party. Our Information Officer
        can be reached at {BRAND.email} or {BRAND.phone}, or by post at{" "}
        {BRAND.address.suburb}, {BRAND.address.city}, {BRAND.address.province}.
      </p>

      <h2 id="collect">What we collect</h2>
      <h3>When you buy something</h3>
      <ul>
        <li>Name, email address and mobile number.</li>
        <li>Delivery address.</li>
        <li>What you ordered and what you paid.</li>
      </ul>
      <p>
        <strong>We never see your card number.</strong> Card details go
        directly to the payment gateway. We receive a reference and a
        yes-or-no, and we store neither the number nor the CVV.
      </p>

      <h3>When you contact us</h3>
      <ul>
        <li>Your name, email, optional phone number and your message.</li>
      </ul>

      <h3>When you just browse</h3>
      <ul>
        <li>
          A cart stored in your own browser. It never reaches our servers
          until you check out.
        </li>
        <li>
          Standard server logs — IP address, browser, pages requested — kept
          for security and kept for 30 days.
        </li>
      </ul>

      <h2 id="why">Why we are allowed to</h2>
      <ul>
        <li>
          <strong>To perform the contract.</strong> We cannot deliver a watch
          without an address.
        </li>
        <li>
          <strong>Legal obligation.</strong> SARS requires invoice records to
          be kept for five years.
        </li>
        <li>
          <strong>Legitimate interest.</strong> Fraud prevention and keeping
          the site working.
        </li>
        <li>
          <strong>Consent.</strong> Marketing email only, and only if you
          opted in.
        </li>
      </ul>

      <h2 id="sharing">Who else sees it</h2>
      <ul>
        <li>
          <strong>Payment gateway</strong> — to take the payment.
        </li>
        <li>
          <strong>Courier</strong> — name, address and phone, to deliver.
        </li>
        <li>
          <strong>Hosting and database providers</strong> — they process on
          our instructions under written agreements.
        </li>
      </ul>
      <p>
        We do not sell personal information. We do not share it for anyone
        else&rsquo;s marketing.
      </p>

      <h2 id="transfers">Information leaving South Africa</h2>
      <p>
        Our hosting and database may run on servers outside South Africa.
        Section 72 of POPIA permits this where the destination country has
        comparable protection, or where you have consented. Your data is
        encrypted in transit and at rest. The hosting region must be
        confirmed and named here before launch.
      </p>

      <h2 id="keep">How long we keep it</h2>
      <ul>
        <li>Order and invoice records: five years, as tax law requires.</li>
        <li>Enquiries: two years.</li>
        <li>Marketing list: until you unsubscribe.</li>
        <li>Server logs: 30 days.</li>
      </ul>

      <h2 id="rights">Your rights</h2>
      <p>Under POPIA you may ask us to:</p>
      <ul>
        <li>Tell you what we hold about you.</li>
        <li>Correct anything wrong.</li>
        <li>
          Delete it, where we are not required to keep it for tax or legal
          reasons.
        </li>
        <li>Stop using it for direct marketing — always, immediately.</li>
        <li>Object to processing based on legitimate interest.</li>
      </ul>
      <p>
        Email {BRAND.email}. We respond within 30 days. If you are not
        satisfied you may complain to the Information Regulator at{" "}
        <strong>inforeg@justice.gov.za</strong>, which costs nothing.
      </p>

      <h2 id="security">Security</h2>
      <p>
        Traffic is encrypted with TLS. Database access is restricted by
        row-level policies so one customer&rsquo;s records are not reachable
        from another&rsquo;s session. Administrative access requires separate
        credentials. If a breach puts your information at risk we will tell
        you and the Information Regulator, as section 22 requires.
      </p>

      <h2 id="cookies">Cookies</h2>
      <p>
        We use what we need to run the site: a cart stored in your
        browser&rsquo;s local storage and a session cookie at checkout.
        Clearing site data empties your cart and nothing else.
      </p>
    </>
  );
}
