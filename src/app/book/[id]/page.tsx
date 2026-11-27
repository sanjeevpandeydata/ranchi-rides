import { notFound } from "next/navigation";
import Image from "next/image";
import { getBikeById } from "@/lib/bikes";
import BookingForm from "@/components/BookingForm";
import { formatINR } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const bike = await getBikeById((await params).id);
  return { title: bike ? `Book ${bike.name}` : "Book a bike" };
}
export default async function BookPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ pickup?: string; return?: string }> }) {
  const { id } = await params; const sp = await searchParams;
  const bike = await getBikeById(id);
  if (!bike) notFound();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Book your ride</h1>
      <p className="mt-1 text-neutral-600">Your booking is created as <strong>Pending</strong> and confirmed manually by our team on WhatsApp.</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <aside className="h-fit rounded-3xl border border-black/10 bg-white p-5 lg:sticky lg:top-24">
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-neutral-100">
            <Image src={bike.primary_image || "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1200&auto=format&fit=crop"} alt={bike.name} fill className="object-cover" sizes="40vw" />
          </div>
          <h2 className="mt-4 text-xl font-bold">{bike.name}</h2>
          <p className="text-sm text-neutral-500">{bike.brand} · {bike.model} · {bike.category}</p>
          <dl className="mt-4 space-y-1.5 text-sm">
            <div className="flex justify-between"><dt className="text-neutral-500">Hourly</dt><dd className="font-semibold">{formatINR(bike.hourly_price)}/hr</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-500">Daily</dt><dd className="font-semibold">{formatINR(bike.daily_price)}/day</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-500">Security deposit</dt><dd className="font-semibold">{formatINR(bike.security_deposit)}</dd></div>
            {bike.engine_capacity && <div className="flex justify-between"><dt className="text-neutral-500">Engine</dt><dd className="font-semibold">{bike.engine_capacity} cc</dd></div>}
          </dl>
        </aside>
        <div className="rounded-3xl border border-black/10 bg-white p-5 sm:p-7">
          <BookingForm bike={bike} initialPickup={sp.pickup} initialReturn={sp.return} />
        </div>
      </div>
    </div>
  );
}
