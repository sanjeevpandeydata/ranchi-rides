import { redirect } from "next/navigation";
import { getAdminProfile } from "@/lib/auth";
import { adminCustomers } from "@/lib/admin-data";
import { config } from "@/lib/config";
import SetupBanner from "@/components/SetupBanner";
export default async function AdminCustomers() {
  const profile = await getAdminProfile();
  if (!profile) redirect("/admin/login");
  const customers = await adminCustomers();
  return (<div>
    <h1 className="text-2xl font-extrabold tracking-tight">Customers ({customers.length})</h1>
    <p className="mt-1 text-sm text-neutral-600">Phone numbers are visible only to admin/staff — never on the public site.</p>
    {!config.isSupabaseConfigured && <div className="mt-4"><SetupBanner what="Supabase is not configured, so no customers can be listed here yet." /></div>}
    {customers.length === 0 ? <p className="mt-6 rounded-2xl border border-dashed p-8 text-center text-neutral-500">No customers yet.</p> : (
      <div className="mt-6 overflow-x-auto rounded-2xl border border-black/10 bg-white">
        <table className="w-full min-w-[600px] text-left text-sm"><thead><tr className="border-b text-xs uppercase text-neutral-500"><th className="px-4 py-3">Name</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Total rentals</th></tr></thead>
        <tbody>{customers.map((c) => (<tr key={c.id} className="border-b last:border-0"><td className="px-4 py-3 font-semibold">{c.name}</td><td className="px-4 py-3">{c.phone}</td><td className="px-4 py-3">{c.email || "—"}</td><td className="px-4 py-3">{c.total_rentals ?? 0}</td></tr>))}</tbody></table>
      </div>)}
  </div>);
}
