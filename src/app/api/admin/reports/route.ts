import { NextResponse } from "next/server";
import { getAdminProfile } from "@/lib/auth";
import { adminBookings } from "@/lib/admin-data";
export async function GET(req: Request) {
  const profile = await getAdminProfile();
  if (!profile) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const bookings = await adminBookings();
  if (new URL(req.url).searchParams.get("format") === "csv") {
    const header = "booking_code,bike,customer,phone,pickup_at,return_at,pricing_type,rental_duration,rental_amount,deposit_amount,total_amount,status\n";
    const rows = bookings.map((b) => [b.booking_code, b.bike?.name || "", b.customer?.name || "", b.customer?.phone || "", b.pickup_at, b.return_at, b.pricing_type, b.rental_duration, b.rental_amount, b.deposit_amount, b.total_amount, b.status].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    return new NextResponse(header + rows, { headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=bookings.csv" } });
  }
  return NextResponse.json({ bookings: bookings.length });
}
