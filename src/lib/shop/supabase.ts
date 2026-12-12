import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase clients.
 *
 * Two of them, and the difference matters:
 *
 *   supabaseBrowser()  anon key, respects RLS, safe in the bundle
 *   supabaseAdmin()    service role, bypasses RLS, server-only
 *
 * supabaseAdmin throws if it is ever reached from the browser. The service
 * role key can read and write every row in the database regardless of policy,
 * so leaking it into a client bundle hands over the whole store. The guard is
 * cheap; the mistake is not.
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** True when the app should read from Supabase rather than the dummy data. */
export const USING_SUPABASE =
  process.env.NEXT_PUBLIC_DATA_SOURCE === "supabase";

let browserClient: SupabaseClient | null = null;

export function supabaseBrowser(): SupabaseClient {
  if (!url || !anonKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set " +
        "when NEXT_PUBLIC_DATA_SOURCE=supabase.",
    );
  }
  browserClient ??= createClient(url, anonKey, {
    auth: { persistSession: true, autoRefreshToken: true },
  });
  return browserClient;
}

export function supabaseAdmin(): SupabaseClient {
  if (typeof window !== "undefined") {
    throw new Error("supabaseAdmin() must never be called in the browser.");
  }
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set.",
    );
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Turn a Storage object path into a public URL.
 *
 * product_images.storage_path holds the path inside the bucket, not a URL,
 * so the project can be restored to a different ref without rewriting rows.
 */
export function mediaUrl(storagePath: string | null): string | null {
  if (!storagePath) return null;
  // Already a local public-folder path (dummy mode) — pass through.
  if (storagePath.startsWith("/") || storagePath.startsWith("http")) {
    return storagePath;
  }
  if (!url) return null;
  return `${url}/storage/v1/object/public/product-media/${storagePath}`;
}
