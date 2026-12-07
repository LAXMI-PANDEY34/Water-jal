import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";

/**
 * Reads the public Supabase environment variables.
 * Uses only the anon key, never service_role.
 *
 * @returns Supabase URL and anon key
 */
export function getSupabasePublicEnv(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in environment."
    );
  }

  return { url, anonKey };
}

/**
 * Creates a typed Supabase browser client for Client Components and Realtime subscriptions.
 *
 * @returns Supabase browser client
 */
export function createClient() {
  const { url, anonKey } = getSupabasePublicEnv();
  return createBrowserClient<Database>(url, anonKey);
}
