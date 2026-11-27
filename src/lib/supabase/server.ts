import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { config } from "@/lib/config";
import type { SupabaseClient } from "@supabase/supabase-js";
export function isSupabaseConfigured(): boolean { return config.isSupabaseConfigured; }
/** Returns null when Supabase is not configured — callers must show setup/empty states, never crash. */
export async function getServerSupabase(): Promise<SupabaseClient | null> {
  if (!config.isSupabaseConfigured) return null;
  const store = await cookies();
  return createServerClient(config.supabaseUrl, config.supabaseAnonKey, {
    cookies: { getAll: () => store.getAll(), setAll: (c) => { try { c.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* read-only context */ } } },
  });
}
