"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import type { Bike } from "@/types";
import { localInputToISO } from "@/lib/format";
export default function MaintenanceForm({ bikes }: { bikes: Bike[] }) {
  const router = useRouter(); const toast = useToast();
  const [loading, setLoading] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setLoading(true);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/maintenance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bike_id: fd.get("bike_id"), starts_at: localInputToISO(String(fd.get("starts_at"))), ends_at: localInputToISO(String(fd.get("ends_at"))), reason: fd.get("reason") || undefined }) });
    const data = await res.json();
    if (!res.ok) toast(data.error || "Could not create block.", "error"); else { toast("Maintenance block created."); router.refresh(); }
    setLoading(false);
  };
  const input = "mt-1 w-full rounded-xl border border-black/15 px-3 py-2.5 text-sm";
  return (
    <form onSubmit={submit} className="h-fit space-y-4 rounded-2xl border border-black/10 bg-white p-5">
      <h2 className="font-bold">Create a maintenance block</h2>
      <label className="block"><span className="text-sm font-semibold">Bike *</span><select name="bike_id" required className={input}>{bikes.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      <label className="block"><span className="text-sm font-semibold">Starts *</span><input name="starts_at" type="datetime-local" required className={input} /></label>
      <label className="block"><span className="text-sm font-semibold">Ends *</span><input name="ends_at" type="datetime-local" required className={input} /></label>
      <label className="block"><span className="text-sm font-semibold">Repair notes</span><textarea name="reason" rows={2} className={input} /></label>
      <button disabled={loading} className="rounded-full bg-[#0C0C0D] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{loading ? "Saving…" : "Create block"}</button>
    </form>
  );
}
