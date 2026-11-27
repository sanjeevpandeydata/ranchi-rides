import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { bookingFormSchema, phoneSchema } from "@/lib/validation";
import { calculateRental } from "@/lib/pricing";
import { isBikeAvailable } from "@/lib/availability";
import { buildBookingWhatsAppUrl } from "@/lib/whatsapp";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { config } from "@/lib/config";
import { DEV_FLEET } from "@/lib/seed";

function bookingCode(): string {
  const y = new Date().getFullYear();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `RR-${y}-${rand}`;
}

export async function POST(req: Request) {
  const rl = rateLimit(`book:${clientIp(req)}`, 10, 60_000);
  if (!rl.allowed) return NextResponse.json({ error: "Too many booking attempts. Please try again shortly." }, { status: 429 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const parsed = bookingFormSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Please check the form and try again." }, { status: 400 });
  const v = parsed.data;
  const phone = phoneSchema.safeParse(v.phone);
  if (!phone.success) return NextResponse.json({ error: "Enter a valid Indian mobile number." }, { status: 400 });
  const pickup = new Date(v.pickupAt); const ret = new Date(v.returnAt);
  if (pickup.getTime() < Date.now() + config.minLeadMinutes * 60_000)
    return NextResponse.json({ error: `Pickup must be at least ${config.minLeadMinutes} minutes from now.` }, { status: 400 });

  const admin = getAdminSupabase();
  // --- No Supabase configured: validate + price locally, return a WhatsApp
  // link WITHOUT persisting. Clearly flagged so the flow is testable locally
  // but never mistaken for a real booking.
  if (!admin) {
    const bike = DEV_FLEET.find((b) => b.id === v.bikeId);
    if (!bike) return NextResponse.json({ error: "Bike not found." }, { status: 404 });
    const quote = calculateRental({ pickupAt: pickup, returnAt: ret, pricingType: v.pricingType, hourlyPrice: bike.hourly_price, dailyPrice: bike.daily_price, securityDeposit: bike.security_deposit });
    const code = bookingCode();
    return NextResponse.json({
      bookingCode: code, status: "pending", demoMode: true,
      message: "Supabase is not configured — booking was validated and priced but NOT saved. Configure Supabase to persist bookings.",
      whatsappUrl: buildBookingWhatsAppUrl({ bookingCode: code, bikeName: bike.name, pickupAt: v.pickupAt, returnAt: v.returnAt, quote, customerName: v.name, customerPhone: phone.data }),
    }, { status: 201 });
  }

  // Fetch bike + blocking periods (server-side, service role).
  const { data: bike, error: bikeErr } = await admin.from("bikes").select("*").eq("id", v.bikeId).single();
  if (bikeErr || !bike) return NextResponse.json({ error: "Bike not found." }, { status: 404 });
  const [{ data: blocking }, { data: maint }] = await Promise.all([
    admin.from("bookings").select("pickup_at, return_at").eq("bike_id", v.bikeId).in("status", ["confirmed", "handed_over"]),
    admin.from("maintenance_blocks").select("starts_at, ends_at").eq("bike_id", v.bikeId),
  ]);
  const check = isBikeAvailable({
    bikeStatus: bike.status,
    blockingBookings: (blocking || []).map((b: { pickup_at: string; return_at: string }) => ({ starts_at: b.pickup_at, ends_at: b.return_at })),
    maintenanceBlocks: (maint || []).map((m: { starts_at: string; ends_at: string }) => ({ starts_at: m.starts_at, ends_at: m.ends_at })),
    pickupAt: v.pickupAt, returnAt: v.returnAt,
  });
  if (!check.available) return NextResponse.json({ error: check.reason }, { status: 409 });

  // SERVER recomputes the price — the client's numbers are never trusted.
  const quote = calculateRental({ pickupAt: pickup, returnAt: ret, pricingType: v.pricingType, hourlyPrice: bike.hourly_price, dailyPrice: bike.daily_price, securityDeposit: bike.security_deposit });
  const code = bookingCode();
  // Upsert customer by phone (normalised), then create the PENDING booking.
  const { data: customer, error: custErr } = await admin.from("customers")
    .upsert({ name: v.name, phone: phone.data, email: v.email || null }, { onConflict: "phone" })
    .select("id").single();
  if (custErr || !customer) return NextResponse.json({ error: "Could not save customer details." }, { status: 500 });
  const { error: bookErr } = await admin.from("bookings").insert({
    booking_code: code, bike_id: bike.id, customer_id: customer.id,
    pickup_at: v.pickupAt, return_at: v.returnAt, pricing_type: v.pricingType,
    rental_duration: quote.units, price_per_unit: quote.pricePerUnit,
    rental_amount: quote.rentalAmount, deposit_amount: quote.depositAmount,
    total_amount: quote.totalAmount, status: "pending",
  });
  if (bookErr) {
    // Overlap trigger / race: surface as a conflict, never as confirmed.
    if (/already booked|maintenance/i.test(bookErr.message)) return NextResponse.json({ error: "This bike was just booked for the selected dates. Please choose different dates." }, { status: 409 });
    return NextResponse.json({ error: "Could not create the booking. Please try again." }, { status: 500 });
  }
  return NextResponse.json({
    bookingCode: code, status: "pending",
    whatsappUrl: buildBookingWhatsAppUrl({ bookingCode: code, bikeName: bike.name, pickupAt: v.pickupAt, returnAt: v.returnAt, quote, customerName: v.name, customerPhone: phone.data }),
  }, { status: 201 });
}
