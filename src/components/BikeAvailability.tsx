"use client";
import { useState } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { localInputToISO } from "@/lib/format";
export default function BikeAvailability({ bikeId, initialPickup, initialReturn }: { bikeId: string; initialPickup?: string; initialReturn?: string }) {
  const [pickup, setPickup] = useState(initialPickup || "");
  const [ret, setRet] = useState(initialReturn || "");
  const [state, setState] = useState<{ available: boolean; reason?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const check = async () => {
    if (!pickup || !ret) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/availability?bikeId=${bikeId}&pickup=${encodeURIComponent(localInputToISO(pickup))}&return=${encodeURIComponent(localInputToISO(ret))}`);
      const data = await res.json();
      setState({ available: Boolean(data.available), reason: data.reason });
    } catch { setState({ available: false, reason: "Could not check availability. Please try again or ask on WhatsApp." }); }
    setLoading(false);
  };
  return (
    <div className="mt-6 rounded-2xl border border-black/10 bg-white p-5">
      <h2 className="font-bold">Check availability</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block"><span className="text-xs font-semibold text-neutral-600">Pickup</span><input type="datetime-local" value={pickup} onChange={(e) => setPickup(e.target.value)} className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2.5 text-sm" /></label>
        <label className="block"><span className="text-xs font-semibold text-neutral-600">Return</span><input type="datetime-local" value={ret} onChange={(e) => setRet(e.target.value)} className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2.5 text-sm" /></label>
      </div>
      <button onClick={check} disabled={loading || !pickup || !ret} className="mt-3 rounded-full bg-[#C6F135] px-5 py-2.5 text-sm font-bold disabled:opacity-50">{loading ? <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Checking…</span> : "Check availability"}</button>
      {state && <p className={`mt-3 flex items-start gap-2 text-sm font-medium ${state.available ? "text-green-700" : "text-red-700"}`}>{state.available ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}{state.available ? "Available for the selected dates — proceed to booking. Final confirmation is manual." : state.reason || "Not available for the selected dates."}</p>}
    </div>
  );
}
