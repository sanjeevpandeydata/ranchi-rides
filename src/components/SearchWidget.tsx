"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Search } from "lucide-react";
export default function SearchWidget({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [pickup, setPickup] = useState("");
  const [ret, setRet] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (pickup) q.set("pickup", pickup);
    if (ret) q.set("return", ret);
    router.push(`/bikes${q.toString() ? `?${q}` : ""}`);
  };
  return (
    <form onSubmit={submit} className={`rounded-2xl bg-white p-4 shadow-xl ${compact ? "" : "sm:p-5"}`} aria-label="Find a bike">
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <label className="block"><span className="mb-1 flex items-center gap-1 text-xs font-semibold text-neutral-600"><CalendarClock className="h-3.5 w-3.5" /> Pickup date &amp; time</span>
          <input type="datetime-local" value={pickup} onChange={(e) => setPickup(e.target.value)} className="w-full rounded-xl border border-black/15 px-3 py-2.5 text-sm outline-none focus:border-black" required /></label>
        <label className="block"><span className="mb-1 flex items-center gap-1 text-xs font-semibold text-neutral-600"><CalendarClock className="h-3.5 w-3.5" /> Return date &amp; time</span>
          <input type="datetime-local" value={ret} onChange={(e) => setRet(e.target.value)} className="w-full rounded-xl border border-black/15 px-3 py-2.5 text-sm outline-none focus:border-black" required /></label>
        <button type="submit" className="inline-flex items-center justify-center gap-2 self-end rounded-xl bg-[#0C0C0D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-black"><Search className="h-4 w-4" /> Find bikes</button>
      </div>
      <p className="mt-2 text-xs text-neutral-500">Times are in Indian Standard Time (Asia/Kolkata).</p>
    </form>
  );
}
