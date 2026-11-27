import { Suspense } from "react";
import { getPublicBikes } from "@/lib/bikes";
import BikeCard from "@/components/BikeCard";
import SetupBanner from "@/components/SetupBanner";
import BikesFilter from "@/components/BikesFilter";
import type { Bike } from "@/types";

export const metadata = { title: "Browse bikes" };
export default async function BikesPage({ searchParams }: { searchParams: Promise<{ q?: string; brand?: string; category?: string; sort?: string; pickup?: string; return?: string }> }) {
  const sp = await searchParams;
  const { bikes, fromSeed } = await getPublicBikes();
  let list: Bike[] = bikes;
  if (sp.q) { const q = sp.q.toLowerCase(); list = list.filter((b) => `${b.name} ${b.brand} ${b.model}`.toLowerCase().includes(q)); }
  if (sp.brand) list = list.filter((b) => b.brand === sp.brand);
  if (sp.category) list = list.filter((b) => b.category === sp.category);
  if (sp.sort === "price-asc") list = [...list].sort((a, b) => a.daily_price - b.daily_price);
  if (sp.sort === "price-desc") list = [...list].sort((a, b) => b.daily_price - a.daily_price);
  if (sp.sort === "hourly-asc") list = [...list].sort((a, b) => a.hourly_price - b.hourly_price);
  const brands = [...new Set(bikes.map((b) => b.brand))].sort();
  const hasDates = Boolean(sp.pickup && sp.return);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Browse bikes</h1>
      <p className="mt-2 text-neutral-600">All prices in INR. Deposit is shown per bike and is refundable as per the terms.</p>
      {fromSeed && (
        <div className="mt-6 rounded-2xl border border-[#9ECB1E]/30 bg-[#9ECB1E]/10 p-4 text-xs sm:text-sm font-medium text-neutral-800 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-[#749b10] animate-pulse" />
            <span><strong>Daily &amp; Monthly Rentals Active:</strong> All 12 bikes are inspected, verified &amp; available in Ranchi.</span>
          </div>
          <span className="text-neutral-600 text-xs">Pickup at Station, Airport, Lalpur or Doorstep Delivery</span>
        </div>
      )}
      {hasDates && <p className="mt-4 rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-neutral-600">Showing availability for {new Date(sp.pickup!).toLocaleString("en-IN")} → {new Date(sp.return!).toLocaleString("en-IN")} (IST). Final availability is confirmed by our team on WhatsApp.</p>}
      <Suspense fallback={<div className="mt-6 rounded-2xl border border-black/10 bg-white p-4 text-sm text-neutral-500">Loading filters…</div>}><BikesFilter brands={brands} current={sp} /></Suspense>
      {list.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed p-10 text-center"><p className="font-semibold">No bikes match those filters.</p><p className="mt-1 text-sm text-neutral-500">Try clearing a filter or searching a different brand.</p></div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((b) => <BikeCard key={b.id} bike={b} />)}</div>
      )}
    </div>
  );
}
