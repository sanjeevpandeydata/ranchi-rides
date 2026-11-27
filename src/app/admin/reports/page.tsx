import { redirect } from "next/navigation";
import { getAdminProfile } from "@/lib/auth";
import { adminBookings, adminPayments, adminBikes } from "@/lib/admin-data";
import { formatINR } from "@/lib/format";
export default async function AdminReports() {
  const profile = await getAdminProfile();
  if (!profile) redirect("/admin/login");
  const [bookings, payments, bikes] = await Promise.all([adminBookings(), adminPayments(), adminBikes()]);
  const revenue = payments.filter((p) => p.payment_status === "recorded" && p.payment_type !== "refund").reduce((a, p) => a + p.amount, 0);
  const perBike = new Map<string, number>();
  bookings.filter((b) => ["confirmed", "handed_over", "completed"].includes(b.status)).forEach((b) => perBike.set(b.bike_id, (perBike.get(b.bike_id) || 0) + 1));
  const mostRented = [...perBike.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([id, n]) => ({ name: bikes.find((x) => x.id === id)?.name || "Unknown bike", count: n }));
  const byMonth = new Map<string, number>();
  bookings.forEach((b) => { const m = (b.created_at || "").slice(0, 7); if (m) byMonth.set(m, (byMonth.get(m) || 0) + 1); });
  const months = [...byMonth.entries()].sort().slice(-6);
  const totalDays = bookings.filter((b) => b.status === "completed").reduce((a, b) => a + (b.pricing_type === "daily" ? b.rental_duration : b.rental_duration / 24), 0);
  const utilisation = bikes.length ? Math.min(100, Math.round((totalDays / (bikes.length * 30)) * 100)) : 0;
  return (<div>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-extrabold tracking-tight">Reports</h1>
      <a href="/api/admin/reports?format=csv" className="rounded-full bg-[#0C0C0D] px-5 py-2.5 text-sm font-bold text-white">Export bookings CSV</a>
    </div>
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[["Total bookings", bookings.length], ["Recorded revenue", formatINR(revenue)], ["Pending requests", bookings.filter((b) => b.status === "pending").length], ["Fleet utilisation (30d, completed)", `${utilisation}%`]].map(([l, v]) => (
        <div key={l as string} className="rounded-2xl border border-black/10 bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{l}</p><p className="mt-1 text-2xl font-extrabold">{v}</p></div>))}
    </div>
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-black/10 bg-white p-5"><h2 className="font-bold">Most rented bikes</h2>
        {mostRented.length === 0 ? <p className="mt-3 text-sm text-neutral-500">No confirmed rentals yet.</p> : <ol className="mt-3 space-y-2">{mostRented.map((m, i) => <li key={m.name} className="flex justify-between text-sm"><span>{i + 1}. {m.name}</span><strong>{m.count} rental(s)</strong></li>)}</ol>}</section>
      <section className="rounded-2xl border border-black/10 bg-white p-5"><h2 className="font-bold">Bookings by month (last 6)</h2>
        {months.length === 0 ? <p className="mt-3 text-sm text-neutral-500">No bookings yet.</p> : <ul className="mt-3 space-y-2">{months.map(([m, n]) => <li key={m} className="flex justify-between text-sm"><span>{m}</span><strong>{n}</strong></li>)}</ul>}</section>
    </div>
  </div>);
}
