/**
 * Central configuration. Every business-facing value comes from the
 * environment (or a clearly-labelled placeholder default) — never hardcode
 * the WhatsApp number, business name or prices in components.
 */
export const config = {
  businessName: process.env.NEXT_PUBLIC_BUSINESS_NAME || "Ranchi Rides",
  businessCity: process.env.NEXT_PUBLIC_BUSINESS_CITY || "Ranchi, Jharkhand",
  businessTagline: process.env.NEXT_PUBLIC_BUSINESS_TAGLINE || "Your Ride. Your City. Your Freedom.",
  /** WhatsApp business number in international format WITHOUT "+" (e.g. 919876543210). Empty = not configured. */
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/[^0-9]/g, ""),
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  timezone: "Asia/Kolkata",
  currency: "INR",
  /** Minimum lead time for a pickup, in minutes. */
  minLeadMinutes: 60,
  /** Maximum rental length, in days. */
  maxRentalDays: 30,
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  isSupabaseConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  isWhatsAppConfigured: Boolean((process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/[^0-9]/g, "")),
} as const;
export const BUSINESS_NAME = config.businessName;
