import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminProfile } from "@/lib/auth";
import { config } from "@/lib/config";
import SetupBanner from "@/components/SetupBanner";
import { adminBikes, adminBookings, adminPayments } from "@/lib/admin-data";
import { formatINR, formatIST } from "@/lib/format";

export default async function AdminDashboard() {
  const profile = await getAdminProfile();
  if (!profile) redirect("/admin/login");
  const [bikes, bookings, payments] = await Promise.all([adminBikes(), adminBookings(), adminPayments()]);
  const total = bikes.length;
  const available = bikes.filter((b) => b.status === "active").length;
  const byStatus = (s: string) => bookings.filter((b) => b.status === s).length;
  const revenue = payments.filter((p) => p.payment_status === "recorded" && p.payment_type !== "refund").reduce((a, p) => a + p.amount, 0)
    - payments.filter((p) => p.payment_type === "refund").reduce((a, p) => a + p.amount, 0);
  const now = new Date();
  const upcoming = bookings.filter((b) => ["confirmed"].includes(b.status) && new Date(b.pickup_at) > now).sort((a, b) => +new Date(a.pickup_at) - +new Date(b.pickup_at)).slice(0, 5);
  const stats: [string, number | string][] = [
    ["Total bikes", total], ["Available bikes", available], ["Pending requests", byStatus("pending")],
    ["Confirmed bookings", byStatus("confirmed")], ["Active rentals (handed over)", byStatus("handed_over")],
    ["Completed rentals", byStatus("completed")], ["Recorded revenue", formatINR(revenue)],
  ];
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-sm text-neutral-600">Signed in as {profile.full_name || profile.id} ({profile.role}) · {config.businessName}, Ranchi</p>
      {!config.isSupabaseConfigured && <div className="mt-4"><SetupBanner what="Supabase is not configured, so the dashboard shows empty states. Connect Supabase to see live bikes, bookings and revenue." /></div>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-black/10 bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{label}</p><p className="mt-1 text-2xl font-extrabold">{value}</p></div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-black/10 bg-white p-5">
          <h2 className="font-bold">Upcoming pickups</h2>
          {upcoming.length === 0 ? <p className="mt-3 text-sm text-neutral-500">No upcoming confirmed pickups.</p> : (
            <ul className="mt-3 space-y-2">{upcoming.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 rounded-xl bg-black/[0.03] px-3 py-2 text-sm">
                <span><strong>{b.booking_code}</strong> · {b.bike?.name || "Bike"} · {b.customer?.name}</span>
                <span className="shrink-0 text-neutral-600">{formatIST(b.pickup_at)}</span>
              </li>))}</ul>)}
        </section>
        <section className="rounded-2xl border border-black/10 bg-white p-5">
          <h2 className="font-bold">Needs attention</h2>
          <p className="mt-3 text-sm text-neutral-600">{byStatus("pending")} pending booking request(s) awaiting your decision. Pending requests do not block a bike — check availability again before confirming.</p>
          <Link href="/admin/bookings?status=pending" className="mt-4 inline-flex rounded-full bg-[#0C0C0D] px-5 py-2.5 text-sm font-bold text-white">Review pending bookings →</Link>
        </section>
      </div>
    </div>
  );
}
