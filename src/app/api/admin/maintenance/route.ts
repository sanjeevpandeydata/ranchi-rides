import { NextResponse } from "next/server";
import { getAdminProfile } from "@/lib/auth";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { maintenanceSchema } from "@/lib/validation";
export async function POST(req: Request) {
  const profile = await getAdminProfile();
  if (!profile) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const s = getAdminSupabase(); if (!s) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const parsed = maintenanceSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  // Block if it overlaps a confirmed/handed-over booking.
  const { data: clashes } = await s.from("bookings").select("booking_code").eq("bike_id", parsed.data.bike_id)
    .in("status", ["confirmed", "handed_over"])
    .lt("pickup_at", parsed.data.ends_at).gt("return_at", parsed.data.starts_at);
  if (clashes && clashes.length > 0) return NextResponse.json({ error: `Overlaps confirmed booking(s): ${clashes.map((c: { booking_code: string }) => c.booking_code).join(", ")}` }, { status: 409 });
  const { error } = await s.from("maintenance_blocks").insert(parsed.data);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
