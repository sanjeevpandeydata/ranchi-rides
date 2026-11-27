import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminProfile } from "@/lib/auth";
import { adminBikes } from "@/lib/admin-data";
import { formatINR } from "@/lib/format";
import { config } from "@/lib/config";
import SetupBanner from "@/components/SetupBanner";
export default async function AdminBikes() {
  const profile = await getAdminProfile();
  if (!profile) redirect("/admin/login");
  const bikes = await adminBikes();
  return (<div>
    <div className="flex items-center justify-between"><h1 className="text-2xl font-extrabold tracking-tight">Bikes ({bikes.length})</h1><Link href="/admin/bikes/new" className="rounded-full bg-[#0C0C0D] px-5 py-2.5 text-sm font-bold text-white">+ Add bike</Link></div>
    {!config.isSupabaseConfigured && <div className="mt-4"><SetupBanner what="Supabase is not configured, so no bikes can be listed or edited here yet." /></div>}
    {bikes.length === 0 ? <p className="mt-6 rounded-2xl border border-dashed p-8 text-center text-neutral-500">No bikes yet. Add your first bike to start taking bookings.</p> : (
      <div className="mt-6 overflow-x-auto rounded-2xl border border-black/10 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm"><thead><tr className="border-b text-xs uppercase text-neutral-500"><th className="px-4 py-3">Bike</th><th className="px-4 py-3">Reg. no.</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Hourly</th><th className="px-4 py-3">Daily</th><th className="px-4 py-3">Deposit</th><th className="px-4 py-3">Status</th><th className="px-4 py-3"></th></tr></thead>
        <tbody>{bikes.map((b) => (<tr key={b.id} className="border-b last:border-0"><td className="px-4 py-3 font-semibold">{b.name}<span className="block text-xs font-normal text-neutral-500">{b.brand} · {b.model}</span></td><td className="px-4 py-3">{b.registration_number || "—"}</td><td className="px-4 py-3 capitalize">{b.category}</td><td className="px-4 py-3">{formatINR(b.hourly_price)}</td><td className="px-4 py-3">{formatINR(b.daily_price)}</td><td className="px-4 py-3">{formatINR(b.security_deposit)}</td><td className="px-4 py-3 capitalize">{b.status}</td><td className="px-4 py-3 text-right"><Link href={`/admin/bikes/${b.id}/edit`} className="font-semibold underline">Edit</Link></td></tr>))}</tbody></table>
      </div>)}
  </div>);
}
