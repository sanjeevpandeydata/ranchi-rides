"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
export default function BikesFilter({ brands, current }: { brands: string[]; current: Record<string, string | undefined> }) {
  const router = useRouter(); const sp = useSearchParams();
  const set = (key: string, value: string) => {
    const q = new URLSearchParams(sp.toString());
    if (value) q.set(key, value); else q.delete(key);
    router.push(`/bikes?${q}`);
  };
  return (
    <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-black/10 bg-white p-4 sm:flex-row sm:flex-wrap sm:items-center">
      <label className="flex flex-1 items-center gap-2 rounded-xl border border-black/15 px-3 py-2">
        <Search className="h-4 w-4 text-neutral-400" />
        <input defaultValue={current.q || ""} onChange={(e) => set("q", e.target.value)} placeholder="Search bike, brand or model…" aria-label="Search bikes" className="w-full text-sm outline-none" />
      </label>
      <select aria-label="Filter by brand" value={current.brand || ""} onChange={(e) => set("brand", e.target.value)} className="rounded-xl border border-black/15 px-3 py-2 text-sm"><option value="">All brands</option>{brands.map((b) => <option key={b} value={b}>{b}</option>)}</select>
      <select aria-label="Filter by category" value={current.category || ""} onChange={(e) => set("category", e.target.value)} className="rounded-xl border border-black/15 px-3 py-2 text-sm">
        <option value="">All categories</option><option value="scooter">Scooter</option><option value="commuter">Commuter</option><option value="cruiser">Cruiser</option><option value="sports">Sports</option><option value="adventure">Adventure</option>
      </select>
      <select aria-label="Sort by price" value={current.sort || ""} onChange={(e) => set("sort", e.target.value)} className="rounded-xl border border-black/15 px-3 py-2 text-sm">
        <option value="">Sort: featured</option><option value="price-asc">Daily price: low to high</option><option value="price-desc">Daily price: high to low</option><option value="hourly-asc">Hourly price: low to high</option>
      </select>
    </div>
  );
}
