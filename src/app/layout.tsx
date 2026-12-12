import type { Metadata, Viewport } from "next";
import { Playfair_Display, Montserrat } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/shop/cart";
import { WishlistProvider } from "@/lib/shop/wishlist";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { WhatsAppFloat } from "@/components/ui/WhatsAppFloat";
import { BRAND, fullAddress } from "@/lib/shop/brand";

/** Fonts are the brief's: Playfair Display for headings, Montserrat for body. */
const display = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const sans = Montserrat({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`https://www.${BRAND.domain}`),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s · ${BRAND.name}`,
  },
  description:
    "Stylish, elegant and affordable watches for men and women. Men's, women's, premium and couples' collections, with nationwide delivery across South Africa.",
  openGraph: {
    type: "website",
    locale: "en_ZA",
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.tagline}`,
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  /**
   * Local business structured data. A watch retailer lives or dies on local
   * search, and without this Google has to guess the trading hours and area
   * from the page text.
   */
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: BRAND.name,
    legalName: BRAND.legalName,
    slogan: BRAND.tagline,
    telephone: BRAND.phoneIntl,
    email: BRAND.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: `${BRAND.address.suburb}, ${BRAND.address.city}`,
      addressRegion: BRAND.address.province,
      addressCountry: "ZA",
    },
    description: fullAddress(),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
        ],
        opens: "08:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "09:00",
        closes: "15:00",
      },
    ],
  };

  return (
    <html lang="en-ZA">
      <body
        className={`${display.variable} ${sans.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <CartProvider>
          <WishlistProvider>
            <Header />
            {children}
            <Footer />
            <CartDrawer />
            <WhatsAppFloat />
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
