import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminProfile } from "@/lib/auth";
import { adminBookings } from "@/lib/admin-data";
import { formatINR, formatIST } from "@/lib/format";
import { config } from "@/lib/config";
import SetupBanner from "@/components/SetupBanner";
const STATUSES = ["pending", "confirmed", "handed_over", "completed", "rejected", "cancelled"];
export default async function AdminBookings({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const profile = await getAdminProfile();
  if (!profile) redirect("/admin/login");
  const sp = await searchParams;
  const bookings = await adminBookings({ status: sp.status, q: sp.q });
  return (<div>
    <h1 className="text-2xl font-extrabold tracking-tight">Bookings ({bookings.length})</h1>
    {!config.isSupabaseConfigured && <div className="mt-4"><SetupBanner what="Supabase is not configured, so no bookings can be listed here yet." /></div>}
    <form className="mt-6 flex flex-wrap gap-3" method="get">
      <input name="q" defaultValue={sp.q || ""} placeholder="Search by booking reference…" aria-label="Search by booking reference" className="rounded-xl border border-black/15 bg-white px-3 py-2.5 text-sm" />
      <select name="status" defaultValue={sp.status || ""} aria-label="Filter by status" className="rounded-xl border border-black/15 bg-white px-3 py-2.5 text-sm"><option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select>
      <button className="rounded-full bg-[#0C0C0D] px-5 py-2.5 text-sm font-bold text-white">Filter</button>
    </form>
    {bookings.length === 0 ? <p className="mt-6 rounded-2xl border border-dashed p-8 text-center text-neutral-500">No bookings match. Pending requests will appear here as soon as a customer submits one.</p> : (
      <div className="mt-6 overflow-x-auto rounded-2xl border border-black/10 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm"><thead><tr className="border-b text-xs uppercase text-neutral-500"><th className="px-4 py-3">Reference</th><th className="px-4 py-3">Bike / customer</th><th className="px-4 py-3">Pickup → Return</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th><th className="px-4 py-3"></th></tr></thead>
        <tbody>{bookings.map((b) => (<tr key={b.id} className="border-b last:border-0"><td className="px-4 py-3 font-mono text-xs font-bold">{b.booking_code}</td><td className="px-4 py-3">{b.bike?.name || "—"}<span className="block text-xs text-neutral-500">{b.customer?.name} · {b.customer?.phone}</span></td><td className="px-4 py-3 text-xs">{formatIST(b.pickup_at)}<span className="block">{formatIST(b.return_at)}</span></td><td className="px-4 py-3">{formatINR(b.total_amount)}</td><td className="px-4 py-3 capitalize">{b.status.replace("_", " ")}</td><td className="px-4 py-3 text-right"><Link href={`/admin/bookings/${b.id}`} className="font-semibold underline">Open</Link></td></tr>))}</tbody></table>
      </div>)}
  </div>);
}
