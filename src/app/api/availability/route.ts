import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { getBikeById } from "@/lib/bikes";
import { isBikeAvailable } from "@/lib/availability";
export async function GET(req: Request) {
  const url = new URL(req.url);
  const bikeId = url.searchParams.get("bikeId"); const pickup = url.searchParams.get("pickup"); const ret = url.searchParams.get("return");
  if (!bikeId || !pickup || !ret) return NextResponse.json({ error: "bikeId, pickup and return are required." }, { status: 400 });
  if (new Date(ret) <= new Date(pickup)) return NextResponse.json({ available: false, reason: "Return must be after pickup." });
  const bike = await getBikeById(bikeId);
  if (!bike) return NextResponse.json({ error: "Bike not found." }, { status: 404 });
  const admin = getAdminSupabase();
  if (!admin) return NextResponse.json({ available: bike.status === "active", reason: bike.status === "active" ? undefined : "This bike is currently unavailable.", demoMode: true });
  const [{ data: blocking }, { data: maint }] = await Promise.all([
    admin.from("bookings").select("pickup_at, return_at").eq("bike_id", bikeId).in("status", ["confirmed", "handed_over"]),
    admin.from("maintenance_blocks").select("starts_at, ends_at").eq("bike_id", bikeId),
  ]);
  const result = isBikeAvailable({
    bikeStatus: bike.status,
    blockingBookings: (blocking || []).map((b: { pickup_at: string; return_at: string }) => ({ starts_at: b.pickup_at, ends_at: b.return_at })),
    maintenanceBlocks: (maint || []).map((m: { starts_at: string; ends_at: string }) => ({ starts_at: m.starts_at, ends_at: m.ends_at })),
    pickupAt: pickup, returnAt: ret,
  });
  return NextResponse.json(result);
}
