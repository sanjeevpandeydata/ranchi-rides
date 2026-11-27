import { redirect, notFound } from "next/navigation";
import { getAdminProfile } from "@/lib/auth";
import { adminBookingById } from "@/lib/admin-data";
import { formatINR, formatIST } from "@/lib/format";
import { buildAdminReplyUrl } from "@/lib/whatsapp";
import BookingActions from "@/components/BookingActions";
import PaymentForm from "@/components/PaymentForm";
import { MessageCircle } from "lucide-react";
export default async function BookingDetail({ params }: { params: Promise<{ id: string }> }) {
  const profile = await getAdminProfile();
  if (!profile) redirect("/admin/login");
  const booking = await adminBookingById((await params).id);
  if (!booking) notFound();
  const confirmMsg = `Hello ${booking.customer?.name || ""}! Your booking ${booking.booking_code} for ${booking.bike?.name || "the bike"} (${formatIST(booking.pickup_at)} → ${formatIST(booking.return_at)}) is CONFIRMED. Total payable: ${formatINR(booking.total_amount)}. Please bring your driving licence to pickup. Thank you!`;
  const rejectMsg = `Hello ${booking.customer?.name || ""}! Unfortunately we cannot confirm booking ${booking.booking_code} for ${booking.bike?.name || "the bike"}. Please message us for alternative bikes or dates. Thank you!`;
  const confirmUrl = booking.customer ? buildAdminReplyUrl(booking.customer.phone, confirmMsg) : null;
  const rejectUrl = booking.customer ? buildAdminReplyUrl(booking.customer.phone, rejectMsg) : null;
  return (<div>
    <h1 className="text-2xl font-extrabold tracking-tight">Booking {booking.booking_code}</h1>
    <p className="mt-1 text-sm text-neutral-600">Status: <strong className="capitalize">{booking.status.replace("_", " ")}</strong> · Created {booking.created_at ? formatIST(booking.created_at) : "—"}</p>
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <section className="rounded-2xl border border-black/10 bg-white p-5">
          <h2 className="font-bold">Booking details</h2>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between"><dt className="text-neutral-500">Bike</dt><dd className="font-semibold">{booking.bike?.name}</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-500">Pickup</dt><dd className="font-semibold">{formatIST(booking.pickup_at)}</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-500">Return</dt><dd className="font-semibold">{formatIST(booking.return_at)}</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-500">Rental</dt><dd className="font-semibold">{booking.rental_duration} {booking.pricing_type === "hourly" ? "hour(s)" : "day(s)"} × {formatINR(booking.price_per_unit)} = {formatINR(booking.rental_amount)}</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-500">Deposit</dt><dd className="font-semibold">{formatINR(booking.deposit_amount)}</dd></div>
            <div className="flex justify-between border-t pt-2 font-extrabold"><dt>Total payable</dt><dd>{formatINR(booking.total_amount)}</dd></div>
          </dl>
        </section>
        <section className="rounded-2xl border border-black/10 bg-white p-5">
          <h2 className="font-bold">Customer</h2>
          <p className="mt-2 text-sm">{booking.customer?.name}</p>
          <p className="text-sm text-neutral-600">{booking.customer?.phone}{booking.customer?.email ? ` · ${booking.customer.email}` : ""}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {confirmUrl && <a href={confirmUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white"><MessageCircle className="h-4 w-4" /> WhatsApp: confirm</a>}
            {rejectUrl && <a href={rejectUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2.5 text-sm font-bold text-white"><MessageCircle className="h-4 w-4" /> WhatsApp: reject</a>}
          </div>
        </section>
        <PaymentForm bookingId={booking.id} />
      </div>
      <div><BookingActions bookingId={booking.id} status={booking.status} adminNotes={booking.admin_notes} /></div>
    </div>
  </div>);
}
