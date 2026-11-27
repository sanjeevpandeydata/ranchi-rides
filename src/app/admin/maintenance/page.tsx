import { redirect } from "next/navigation";
import { getAdminProfile } from "@/lib/auth";
import { adminMaintenance, adminBikes } from "@/lib/admin-data";
import { formatIST } from "@/lib/format";
import MaintenanceForm from "@/components/MaintenanceForm";
export default async function AdminMaintenance() {
  const profile = await getAdminProfile();
  if (!profile) redirect("/admin/login");
  const [blocks, bikes] = await Promise.all([adminMaintenance(), adminBikes()]);
  return (<div>
    <h1 className="text-2xl font-extrabold tracking-tight">Maintenance blocks</h1>
    <p className="mt-1 text-sm text-neutral-600">Blocked periods prevent rentals and block admin confirmation for overlapping dates.</p>
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <MaintenanceForm bikes={bikes} />
      <section className="rounded-2xl border border-black/10 bg-white p-5">
        <h2 className="font-bold">Existing blocks ({blocks.length})</h2>
        {blocks.length === 0 ? <p className="mt-3 text-sm text-neutral-500">No maintenance blocks.</p> : (
          <ul className="mt-3 space-y-2">{blocks.map((b) => (<li key={b.id} className="rounded-xl bg-black/[0.03] px-3 py-2 text-sm"><strong>{b.bike?.name || "Bike"}</strong> · {formatIST(b.starts_at)} → {formatIST(b.ends_at)}{b.reason ? <span className="block text-neutral-600">{b.reason}</span> : null}</li>))}</ul>)}
      </section>
    </div>
  </div>);
}
