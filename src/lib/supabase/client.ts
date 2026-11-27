import { createBrowserClient } from "@supabase/ssr";
import { config } from "@/lib/config";
import type { SupabaseClient } from "@supabase/supabase-js";
let browser: SupabaseClient | null = null;
export function isSupabaseConfigured(): boolean { return config.isSupabaseConfigured; }
export function getBrowserSupabase(): SupabaseClient | null {
  if (!config.isSupabaseConfigured) return null;
  if (!browser) browser = createBrowserClient(config.supabaseUrl, config.supabaseAnonKey);
  return browser;
}
