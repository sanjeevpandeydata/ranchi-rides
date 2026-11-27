import { NextResponse } from "next/server";
import { getAdminProfile } from "@/lib/auth";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { bikeSchema } from "@/lib/validation";
export async function POST(req: Request) {
  const profile = await getAdminProfile();
  if (!profile) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const s = getAdminSupabase(); if (!s) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const body = await req.json();
  const parsed = bikeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const { data, error } = await s.from("bikes").insert(parsed.data).select("id").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const imageUrl = (body as { image_url?: string }).image_url;
  if (imageUrl) await s.from("bike_images").insert({ bike_id: data.id, image_url: imageUrl, is_primary: true, sort_order: 0 });
  return NextResponse.json({ id: data.id }, { status: 201 });
}
