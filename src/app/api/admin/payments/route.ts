import { NextResponse } from "next/server";
import { getAdminProfile } from "@/lib/auth";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { z } from "zod";
const schema = z.object({ booking_id: z.string().uuid(), amount: z.number().int().positive(), payment_type: z.enum(["rental", "deposit", "refund"]), payment_method: z.enum(["cash", "upi", "bank_transfer", "other"]) });
export async function POST(req: Request) {
  const profile = await getAdminProfile();
  if (!profile) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const s = getAdminSupabase(); if (!s) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payment record." }, { status: 400 });
  const { error } = await s.from("payment_records").insert({ ...parsed.data, recorded_by: profile.id });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
