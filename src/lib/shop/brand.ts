/**
 * TPE Timepieces — company constants.
 *
 * Taken from the client's website brief. Anything the brief marks "to be
 * confirmed" is null here rather than invented: South Africa's Consumer
 * Protection Act and the ECT Act both require a trading site to show
 * accurate supplier details, and a placeholder registration number is worse
 * than none at all. Components check for null and omit the line.
 */

export const BRAND = {
  name: "TPE Timepieces",
  legalName: "TPE Corporation (Pty) Ltd",
  tagline: "Timeless Elegance. Exceptional Style.",
  strapline: "Your Time. Your Style. Your Statement.",

  /** Brief: "Registration number: To be provided". */
  registration: null as string | null,
  /** Brief: "Year established: To be confirmed". */
  established: null as string | null,
  /** Not in the brief. A VAT number may not exist below the R1m threshold. */
  vatNumber: null as string | null,

  address: {
    suburb: "Birchleigh",
    city: "Kempton Park",
    province: "Gauteng",
    country: "South Africa",
  },

  email: "Thipe_lethabo@yahoo.com",
  phone: "063 658 0978",
  phoneIntl: "+27636580978",
  /** Brief marks the WhatsApp number "(to confirm)". */
  whatsapp: "+27 63 658 0978",
  whatsappIntl: "27636580978",

  hours: [
    { days: "Monday to Friday", time: "08:00 – 18:00" },
    { days: "Saturday", time: "09:00 – 15:00" },
    { days: "Sunday", time: "Closed for customer support" },
    { days: "Online shopping", time: "24 hours, every day" },
  ],

  /**
   * Brief: "Actual account links to be supplied once confirmed."
   * Rendered only when href is set, so no link goes out to a dead profile.
   */
  social: [
    { label: "Instagram", href: null as string | null },
    { label: "Facebook", href: null as string | null },
    { label: "TikTok", href: null as string | null },
    { label: "LinkedIn", href: null as string | null },
  ],

  domain: "tpetimepieces.co.za",
} as const;

/** Standard South African VAT rate. Displayed prices include it. */
export const VAT_RATE = 0.15;

/** Free delivery at and above this value. */
export const FREE_SHIPPING_THRESHOLD_CENTS = 150_000; // R 1 500

/** Courier charge below the threshold. */
export const SHIPPING_FLAT_CENTS = 9_900; // R 99

export const SHIPPING_COPY = {
  lead: "Nationwide courier delivery, 2–4 working days.",
  free: "Free delivery on orders over R 1 500.",
  returns: "7-day returns on unworn watches in original packaging.",
  warranty: "12-month warranty on the movement.",
  collection: "Collection from Birchleigh, Kempton Park, by arrangement.",
} as const;

/** Accepted at checkout, per the brief. All marked subject to setup. */
export const PAYMENT_METHODS_COPY = [
  "EFT",
  "Debit and credit cards",
  "PayFast",
  "Instant EFT",
  "Payflex",
] as const;

/** Prefilled WhatsApp link. Used by the float button and product enquiries. */
export function whatsappLink(message: string): string {
  return `https://wa.me/${BRAND.whatsappIntl}?text=${encodeURIComponent(message)}`;
}

export function fullAddress(): string {
  const a = BRAND.address;
  return `${a.suburb}, ${a.city}, ${a.province}, ${a.country}`;
}
