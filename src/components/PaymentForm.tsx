"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
export default function PaymentForm({ bookingId }: { bookingId: string }) {
  const router = useRouter(); const toast = useToast();
  const [loading, setLoading] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setLoading(true);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/payments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ booking_id: bookingId, amount: Number(fd.get("amount")), payment_type: fd.get("payment_type"), payment_method: fd.get("payment_method") }) });
    const data = await res.json();
    if (!res.ok) toast(data.error || "Could not record payment.", "error"); else { toast("Payment recorded."); router.refresh(); }
    setLoading(false);
  };
  const input = "rounded-xl border border-black/15 px-3 py-2.5 text-sm";
  return (
    <section className="rounded-2xl border border-black/10 bg-white p-5">
      <h2 className="font-bold">Record a payment</h2>
      <p className="mt-1 text-xs text-neutral-500">Cash / UPI / bank transfer — recorded by the admin, never taken online.</p>
      <form onSubmit={submit} className="mt-3 flex flex-wrap gap-2">
        <input name="amount" type="number" min={1} required placeholder="Amount ₹" aria-label="Amount in rupees" className={input} />
        <select name="payment_type" aria-label="Payment type" className={input}><option value="rental">Rental</option><option value="deposit">Deposit</option><option value="refund">Refund</option></select>
        <select name="payment_method" aria-label="Payment method" className={input}><option value="cash">Cash</option><option value="upi">UPI</option><option value="bank_transfer">Bank transfer</option><option value="other">Other</option></select>
        <button disabled={loading} className="rounded-full bg-[#0C0C0D] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{loading ? "Saving…" : "Record"}</button>
      </form>
    </section>
  );
}
