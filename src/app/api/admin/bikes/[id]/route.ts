import { NextResponse } from "next/server";
import { getAdminProfile } from "@/lib/auth";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { bikeSchema } from "@/lib/validation";
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const profile = await getAdminProfile();
  if (!profile) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const s = getAdminSupabase(); if (!s) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const id = (await params).id;
  const body = await req.json();
  const parsed = bikeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const { error } = await s.from("bikes").update(parsed.data).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const imageUrl = (body as { image_url?: string }).image_url;
  if (imageUrl) {
    await s.from("bike_images").delete().eq("bike_id", id).eq("is_primary", true);
    await s.from("bike_images").insert({ bike_id: id, image_url: imageUrl, is_primary: true, sort_order: 0 });
  }
  return NextResponse.json({ ok: true });
}
export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  // Archive instead of hard delete — bookings reference the bike (FK RESTRICT).
  const profile = await getAdminProfile();
  if (!profile) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const s = getAdminSupabase(); if (!s) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const { error } = await s.from("bikes").update({ status: "archived" }).eq("id", (await params).id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
