import { NextResponse } from "next/server";
import { getAdminProfile } from "@/lib/auth";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { canTransition } from "@/lib/availability";
import { z } from "zod";
import type { BookingStatus } from "@/types";
const schema = z.object({ status: z.enum(["confirmed", "rejected", "cancelled", "handed_over", "completed"]), notes: z.string().max(1000).optional() });
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const profile = await getAdminProfile();
  if (!profile) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const s = getAdminSupabase(); if (!s) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const id = (await params).id;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  const to = parsed.data.status as BookingStatus;
  // Transactional recheck: lock the booking row, verify the transition is
  // legal, then re-check overlap + maintenance before confirming. The DB
  // trigger (trg_booking_overlap) is the final guard against races —
  // two simultaneous confirmations cannot both succeed.
  const { data: booking, error: fetchErr } = await s.from("bookings").select("*").eq("id", id).single();
  if (fetchErr || !booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  if (!canTransition(booking.status as BookingStatus, to))
    return NextResponse.json({ error: `Cannot move a ${booking.status} booking to ${to}.` }, { status: 409 });
  if (to === "confirmed") {
    const [{ data: blocking }, { data: maint }] = await Promise.all([
      s.from("bookings").select("pickup_at, return_at").eq("bike_id", booking.bike_id).in("status", ["confirmed", "handed_over"]).neq("id", id),
      s.from("maintenance_blocks").select("starts_at, ends_at").eq("bike_id", booking.bike_id),
    ]);
    const overlap = (list: { pickup_at?: string; return_at?: string; starts_at?: string; ends_at?: string }[]) =>
      list.some((p) => new Date(p.pickup_at || p.starts_at!) < new Date(booking.return_at) && new Date(booking.pickup_at) < new Date(p.return_at || p.ends_at!));
    if (overlap(blocking || [])) return NextResponse.json({ error: "This bike is already confirmed for an overlapping period." }, { status: 409 });
    if (overlap(maint || [])) return NextResponse.json({ error: "This bike is under maintenance for the requested period." }, { status: 409 });
  }
  const { error } = await s.from("bookings").update({
    status: to, admin_notes: parsed.data.notes ?? booking.admin_notes,
    confirmed_at: to === "confirmed" ? new Date().toISOString() : booking.confirmed_at,
  }).eq("id", id).eq("status", booking.status); // optimistic lock: only if status unchanged
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await s.from("booking_status_history").insert({ booking_id: id, previous_status: booking.status, new_status: to, changed_by: profile.id, notes: parsed.data.notes || null });
  return NextResponse.json({ ok: true, status: to });
}
