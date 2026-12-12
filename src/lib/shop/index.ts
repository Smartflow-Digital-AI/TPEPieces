import * as dummy from "./queries";
import * as live from "./supabase-queries";
import { USING_SUPABASE } from "./supabase";

/**
 * The single import point for product data.
 *
 * Components import from "@/lib/shop" and never from the adapters directly,
 * so switching backends is one environment variable:
 *
 *   NEXT_PUBLIC_DATA_SOURCE=supabase
 *
 * Both adapters are imported here, which means supabase-js is in the bundle
 * even in dummy mode. That is deliberate — the alternative is a dynamic
 * import that turns every one of these into a promise chain, and the
 * client is around 40 kB gzipped. If that matters later, the shop routes
 * are server components, so move the switch into a server-only module.
 */

const impl = USING_SUPABASE ? live : dummy;

export const getCategories = impl.getCategories;
export const getCategory = impl.getCategory;
export const getCollections = impl.getCollections;
export const getCollection = impl.getCollection;
export const getProducts = impl.getProducts;
export const getFeaturedProducts = impl.getFeaturedProducts;
export const getProduct = impl.getProduct;
export const getProductSlugs = impl.getProductSlugs;
export const getRelatedProducts = impl.getRelatedProducts;
export const getPriceRange = impl.getPriceRange;
export const resolveCart = impl.resolveCart;
export const submitEnquiry = impl.submitEnquiry;
export const subscribe = impl.subscribe;

export * from "./types";
export * from "./format";
export { BRAND, SHIPPING_COPY, VAT_RATE } from "./brand";
