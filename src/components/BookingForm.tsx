"use client";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MessageCircle, Loader2, CheckCircle2 } from "lucide-react";
import type { Bike } from "@/types";
import { bookingFormSchema, normalizePhone } from "@/lib/validation";
import { calculateRental } from "@/lib/pricing";
import { formatINR, localInputToISO } from "@/lib/format";
import { useToast } from "@/components/Toast";
import type { z } from "zod";

type FormValues = z.input<typeof bookingFormSchema>;

export default function BookingForm({ bike, initialPickup, initialReturn }: { bike: Bike; initialPickup?: string; initialReturn?: string }) {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ bookingCode: string; whatsappUrl: string | null } | null>(null);
  const { register, watch, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: { bikeId: bike.id, pricingType: "daily", pickupAt: initialPickup || "", returnAt: initialReturn || "", name: "", phone: "", email: "", termsAccepted: false },
  });
  const pickup = watch("pickupAt"); const ret = watch("returnAt"); const pricingType = watch("pricingType");
  const quote = useMemo(() => {
    if (!pickup || !ret) return null;
    try { const q = calculateRental({ pickupAt: localInputToISO(pickup), returnAt: localInputToISO(ret), pricingType, hourlyPrice: bike.hourly_price, dailyPrice: bike.daily_price, securityDeposit: bike.security_deposit }); return q.units > 0 ? q : null; } catch { return null; }
  }, [pickup, ret, pricingType, bike]);

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, phone: normalizePhone(values.phone), pickupAt: localInputToISO(values.pickupAt), returnAt: localInputToISO(values.returnAt) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed. Please try again.");
      setResult({ bookingCode: data.bookingCode, whatsappUrl: data.whatsappUrl });
      toast("Booking request created — now send it on WhatsApp.");
    } catch (e) { toast(e instanceof Error ? e.message : "Booking failed.", "error"); }
    setSubmitting(false);
  };

  if (result) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" />
        <h2 className="mt-3 text-xl font-bold">Booking request created</h2>
        <p className="mt-1 text-sm text-neutral-600">Your reference is <strong>{result.bookingCode}</strong>. Status: <strong>Pending</strong> — we confirm manually.</p>
        <p className="mt-2 text-sm text-neutral-600">Please <strong>send the prefilled message</strong> — we will reply to confirm or decline.</p>
        {result.whatsappUrl ? (
          <a href={result.whatsappUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-bold text-white"><MessageCircle className="h-4 w-4" /> Open WhatsApp &amp; send booking</a>
        ) : (
          <p className="mt-4 rounded-xl border border-black/10 bg-neutral-100 p-3 text-sm text-neutral-600">WhatsApp is not set up yet. Your request is saved as <strong>{result.bookingCode}</strong> — please contact the business directly.</p>
        )}
        <p className="mt-3 text-xs text-neutral-500">Keep your booking reference handy. You can also find us from the Contact page.</p>
      </div>
    );
  }

  const field = "w-full rounded-xl border border-black/15 px-3 py-2.5 text-sm outline-none focus:border-black";
  const err = (m?: string) => m ? <p className="mt-1 text-xs text-red-600" role="alert">{m}</p> : null;
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="text-sm font-semibold">Pickup date &amp; time *</span><input type="datetime-local" {...register("pickupAt")} className={field} />{err(errors.pickupAt?.message)}</label>
        <label className="block"><span className="text-sm font-semibold">Return date &amp; time *</span><input type="datetime-local" {...register("returnAt")} className={field} />{err(errors.returnAt?.message)}</label>
      </div>
      <fieldset><legend className="text-sm font-semibold">Rental type</legend>
        <div className="mt-2 flex gap-3">
          {(["hourly", "daily"] as const).map((t) => (
            <label key={t} className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-black/15 px-4 py-2 text-sm capitalize has-[:checked]:border-black has-[:checked]:bg-black has-[:checked]:text-white">
              <input type="radio" value={t} {...register("pricingType")} className="sr-only" /> {t} — {formatINR(t === "hourly" ? bike.hourly_price : bike.daily_price)}/{t === "hourly" ? "hr" : "day"}
            </label>))}
        </div>{err(errors.pricingType?.message)}
      </fieldset>
      {quote && (
        <div className="rounded-2xl bg-[#0C0C0D] p-5 text-white" aria-live="polite">
          <h3 className="font-bold">Price summary</h3>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between"><dt>Duration</dt><dd className="font-semibold">{quote.durationText}</dd></div>
            <div className="flex justify-between"><dt>Rental ({quote.units} × {formatINR(quote.pricePerUnit)}/{quote.unitLabel})</dt><dd className="font-semibold">{formatINR(quote.rentalAmount)}</dd></div>
            <div className="flex justify-between"><dt>Security deposit (refundable)</dt><dd className="font-semibold">{formatINR(quote.depositAmount)}</dd></div>
            <div className="flex justify-between border-t border-white/20 pt-2 text-base font-extrabold"><dt>Total payable</dt><dd>{formatINR(quote.totalAmount)}</dd></div>
          </dl>
          <p className="mt-2 text-xs text-neutral-400">We re-check this price when you submit — the price agreed at confirmation is the price you pay.</p>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="text-sm font-semibold">Full name *</span><input {...register("name")} placeholder="e.g. Aman Kumar" autoComplete="name" className={field} />{err(errors.name?.message)}</label>
        <label className="block"><span className="text-sm font-semibold">Phone (WhatsApp) *</span><input {...register("phone")} placeholder="10-digit mobile number" autoComplete="tel" inputMode="tel" className={field} />{err(errors.phone?.message)}</label>
      </div>
      <label className="block"><span className="text-sm font-semibold">Email (optional)</span><input type="email" {...register("email")} placeholder="you@example.com" autoComplete="email" className={field} />{err(errors.email?.message)}</label>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" {...register("termsAccepted")} className="mt-1" /> <span>I accept the <a href="/terms" target="_blank" className="font-semibold underline">rental terms</a> and <a href="/cancellation" target="_blank" className="font-semibold underline">cancellation policy</a>.</span></label>
      {err(errors.termsAccepted?.message)}
      <button type="submit" disabled={submitting || !quote} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white hover:brightness-95 disabled:opacity-50">
        {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating booking…</> : <><MessageCircle className="h-4 w-4" /> Book via WhatsApp</>}
      </button>
    </form>
  );
}
