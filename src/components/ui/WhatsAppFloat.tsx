"use client";

import { usePathname } from "next/navigation";
import { BRAND, whatsappLink } from "@/lib/shop/brand";

/**
 * Floating WhatsApp button, required by the brief.
 *
 * Hidden on checkout: a button that navigates away from a half-completed
 * payment form is the most expensive thing you can put on that page.
 */
export function WhatsAppFloat() {
  const pathname = usePathname();
  if (pathname.startsWith("/checkout")) return null;

  return (
    <a
      href={whatsappLink(
        `Good day ${BRAND.name}, I would like to enquire about a watch.`,
      )}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-float"
      aria-label="Chat to us on WhatsApp"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.69.25-1.29.18-1.41-.07-.12-.27-.2-.57-.35M12.04 2a9.9 9.9 0 0 0-8.5 15.02L2 22.5l5.63-1.48A9.9 9.9 0 1 0 12.04 2m0 1.67a8.22 8.22 0 0 1 6.9 12.66l-.2.32.84 3.06-3.14-.82-.31.18a8.2 8.2 0 1 1-4.09-15.4" />
      </svg>
      <span className="hidden sm:inline">WhatsApp us</span>
    </a>
  );
}
