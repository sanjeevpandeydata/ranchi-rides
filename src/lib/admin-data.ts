/** Server-only admin data access (service-role). Returns empty data when Supabase is not configured. */
import { getAdminSupabase } from "./supabase/admin";
import type { Bike, Booking, Customer, MaintenanceBlock, PaymentRecord } from "@/types";

export async function adminBikes(): Promise<Bike[]> {
  const s = getAdminSupabase(); if (!s) return [];
  const { data } = await s.from("bikes").select("*, bike_images(*)").order("created_at", { ascending: false });
  return (data || []) as unknown as Bike[];
}
export async function adminBookings(filter: { status?: string; q?: string } = {}): Promise<Booking[]> {
  const s = getAdminSupabase(); if (!s) return [];
  let query = s.from("bookings").select("*, bikes(name,brand), customers(name,phone,email)").order("created_at", { ascending: false });
  if (filter.status) query = query.eq("status", filter.status);
  if (filter.q) query = query.ilike("booking_code", `%${filter.q}%`);
  const { data } = await query.limit(200);
  return ((data || []).map((b: Record<string, unknown>) => ({ ...b, bike: b.bikes, customer: b.customers })) as unknown as Booking[]);
}
export async function adminBookingById(id: string): Promise<Booking | null> {
  const s = getAdminSupabase(); if (!s) return null;
  const { data } = await s.from("bookings").select("*, bikes(*), customers(*)").eq("id", id).single();
  if (!data) return null;
  return { ...(data as unknown as Booking), bike: (data as Record<string, unknown>).bikes as never, customer: (data as Record<string, unknown>).customers as never };
}
export async function adminCustomers(): Promise<Customer[]> {
  const s = getAdminSupabase(); if (!s) return [];
  const { data } = await s.from("customers").select("*").order("created_at", { ascending: false });
  const { data: bookings } = await s.from("bookings").select("customer_id");
  const counts = new Map<string, number>();
  (bookings || []).forEach((b: { customer_id: string }) => counts.set(b.customer_id, (counts.get(b.customer_id) || 0) + 1));
  return ((data || []).map((c: Customer) => ({ ...c, total_rentals: counts.get(c.id) || 0 })) as Customer[]);
}
export async function adminMaintenance(): Promise<MaintenanceBlock[]> {
  const s = getAdminSupabase(); if (!s) return [];
  const { data } = await s.from("maintenance_blocks").select("*, bikes(name)").order("starts_at", { ascending: false });
  return ((data || []).map((m: Record<string, unknown>) => ({ ...m, bike: m.bikes })) as unknown as MaintenanceBlock[]);
}
export async function adminPayments(): Promise<PaymentRecord[]> {
  const s = getAdminSupabase(); if (!s) return [];
  const { data } = await s.from("payment_records").select("*").order("created_at", { ascending: false });
  return (data || []) as PaymentRecord[];
}
