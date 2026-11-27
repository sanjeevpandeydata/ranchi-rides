"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import type { Bike } from "@/types";
const CATEGORIES = ["scooter", "commuter", "cruiser", "sports", "adventure"];
export default function BikeForm({ bike }: { bike?: Bike }) {
  const router = useRouter(); const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState(bike?.primary_image || "");
  const [uploading, setUploading] = useState(false);
  const upload = async (file: File) => {
    setUploading(true);
    const fd = new FormData(); fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) { setImageUrl(data.url); toast("Image uploaded."); } else toast(data.error || "Upload failed.", "error");
    setUploading(false);
  };
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setLoading(true);
    const fd = new FormData(e.currentTarget);
    const payload: Record<string, unknown> = Object.fromEntries(fd.entries());
    payload.image_url = imageUrl || undefined;
    ["engine_capacity", "mileage", "hourly_price", "daily_price", "security_deposit"].forEach((k) => { if (payload[k] !== "") payload[k] = Number(payload[k]); });
    const url = bike ? `/api/admin/bikes/${bike.id}` : "/api/admin/bikes";
    const res = await fetch(url, { method: bike ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) { toast(data.error || "Could not save bike.", "error"); setLoading(false); return; }
    toast("Bike saved."); router.push("/admin/bikes"); router.refresh();
  };
  const input = "mt-1 w-full rounded-xl border border-black/15 px-3 py-2.5 text-sm";
  const dv = (k: keyof Bike) => (bike?.[k] as string | number | null) ?? "";
  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl border border-black/10 bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="text-sm font-semibold">Name *</span><input name="name" required defaultValue={dv("name")} className={input} /></label>
        <label className="block"><span className="text-sm font-semibold">Brand *</span><input name="brand" required defaultValue={dv("brand")} className={input} /></label>
        <label className="block"><span className="text-sm font-semibold">Model *</span><input name="model" required defaultValue={dv("model")} className={input} /></label>
        <label className="block"><span className="text-sm font-semibold">Registration number</span><input name="registration_number" defaultValue={dv("registration_number")} className={input} /></label>
        <label className="block"><span className="text-sm font-semibold">Category *</span><select name="category" defaultValue={bike?.category || "commuter"} className={input}>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
        <label className="block"><span className="text-sm font-semibold">Status *</span><select name="status" defaultValue={bike?.status || "active"} className={input}><option value="active">Active</option><option value="maintenance">Maintenance</option><option value="archived">Archived</option></select></label>
        <label className="block"><span className="text-sm font-semibold">Engine (cc)</span><input name="engine_capacity" type="number" defaultValue={dv("engine_capacity")} className={input} /></label>
        <label className="block"><span className="text-sm font-semibold">Mileage (km/l, where verified)</span><input name="mileage" type="number" step="0.1" defaultValue={dv("mileage")} className={input} /></label>
        <label className="block"><span className="text-sm font-semibold">Transmission</span><input name="transmission" defaultValue={dv("transmission")} className={input} /></label>
        <label className="block"><span className="text-sm font-semibold">Fuel type</span><input name="fuel_type" defaultValue={dv("fuel_type") || "Petrol"} className={input} /></label>
        <label className="block"><span className="text-sm font-semibold">Hourly price (₹) *</span><input name="hourly_price" type="number" required min={0} defaultValue={dv("hourly_price")} className={input} /></label>
        <label className="block"><span className="text-sm font-semibold">Daily price (₹) *</span><input name="daily_price" type="number" required min={0} defaultValue={dv("daily_price")} className={input} /></label>
        <label className="block"><span className="text-sm font-semibold">Security deposit (₹) *</span><input name="security_deposit" type="number" required min={0} defaultValue={dv("security_deposit")} className={input} /></label>
      </div>
      <label className="block"><span className="text-sm font-semibold">Description</span><textarea name="description" rows={3} defaultValue={bike?.description || ""} className={input} /></label>
      <div>
        <span className="text-sm font-semibold">Primary image</span>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Upload bike image" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }} className="text-sm" />
          <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="…or paste an image URL" className="min-w-64 flex-1 rounded-xl border border-black/15 px-3 py-2 text-sm" />
        </div>
        {uploading && <p className="mt-1 text-xs text-neutral-500">Uploading…</p>}
        {imageUrl && <img src={imageUrl} alt="Bike preview" className="mt-3 h-32 w-auto rounded-xl object-cover" />}
        <p className="mt-1 text-xs text-neutral-500">Images are validated server-side (JPEG/PNG/WebP, max 5 MB) and stored in the Supabase Storage bucket <code>bike-images</code>.</p>
      </div>
      <button disabled={loading} className="rounded-full bg-[#0C0C0D] px-6 py-3 text-sm font-bold text-white disabled:opacity-50">{loading ? "Saving…" : bike ? "Save changes" : "Add bike"}</button>
    </form>
  );
}
