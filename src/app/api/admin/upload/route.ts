import { NextResponse } from "next/server";
import { getAdminProfile } from "@/lib/auth";
import { getAdminSupabase } from "@/lib/supabase/admin";
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;
export async function POST(req: Request) {
  const profile = await getAdminProfile();
  if (!profile) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const s = getAdminSupabase(); if (!s) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Only JPEG, PNG or WebP images are allowed." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Image must be under 5 MB." }, { status: 400 });
  const ext = file.type.split("/")[1];
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await s.storage.from("bike-images").upload(path, file, { contentType: file.type, upsert: false });
  if (error) return NextResponse.json({ error: `Upload failed: ${error.message}. Create the public bucket "bike-images" in Supabase Storage first.` }, { status: 500 });
  const { data } = s.storage.from("bike-images").getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl });
}
