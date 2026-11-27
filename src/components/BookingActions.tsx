"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import type { BookingStatus } from "@/types";
const ACTIONS: { to: BookingStatus; label: string; cls: string }[] = [
  { to: "confirmed", label: "Confirm booking", cls: "bg-green-600 text-white" },
  { to: "rejected", label: "Reject", cls: "bg-red-600 text-white" },
  { to: "cancelled", label: "Cancel", cls: "bg-neutral-200 text-black" },
  { to: "handed_over", label: "Mark handed over", cls: "bg-[#0C0C0D] text-white" },
  { to: "completed", label: "Mark completed", cls: "bg-[#C6F135] text-black" },
];
export default function BookingActions({ bookingId, status, adminNotes }: { bookingId: string; status: BookingStatus; adminNotes?: string | null }) {
  const router = useRouter(); const toast = useToast();
  const [notes, setNotes] = useState(adminNotes || "");
  const [loading, setLoading] = useState<BookingStatus | null>(null);
  const act = async (to: BookingStatus) => {
    setLoading(to);
    const res = await fetch(`/api/admin/bookings/${bookingId}/status`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: to, notes }) });
    const data = await res.json();
    if (!res.ok) toast(data.error || "Action failed.", "error");
    else { toast(`Booking ${to.replace("_", " ")}.`); router.refresh(); }
    setLoading(null);
  };
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5">
      <h2 className="font-bold">Admin actions</h2>
      <p className="mt-1 text-xs text-neutral-500">Current status: <strong className="capitalize">{status.replace("_", " ")}</strong>. Confirming rechecks availability inside a database transaction; overlapping confirmed bookings and maintenance blocks will block it.</p>
      <label className="mt-4 block"><span className="text-sm font-semibold">Admin notes</span>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Internal notes — e.g. licence verified, deposit received…" className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2.5 text-sm" /></label>
      <div className="mt-4 flex flex-wrap gap-2">
        {ACTIONS.map((a) => (<button key={a.to} onClick={() => act(a.to)} disabled={loading !== null} className={`rounded-full px-4 py-2.5 text-sm font-bold disabled:opacity-50 ${a.cls}`}>{loading === a.to ? "Working…" : a.label}</button>))}
      </div>
    </div>
  );
}
