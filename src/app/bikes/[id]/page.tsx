import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Gauge,
  Fuel,
  Cog,
  IndianRupee,
  ShieldCheck,
  ArrowRight,
  MessageCircle,
  MapPin,
  CheckCircle2,
  Calendar,
  Sparkles,
  PhoneCall,
} from "lucide-react";
import { getBikeById } from "@/lib/bikes";
import { formatINR } from "@/lib/format";
import { config } from "@/lib/config";
import BikeAvailability from "@/components/BikeAvailability";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const bike = await getBikeById((await params).id);
  return {
    title: bike
      ? `${bike.name} Rent in Ranchi — Daily & Monthly Rentals | Ranchi Rides`
      : "Bike not found",
    description: bike
      ? `${bike.name} available for rent in Ranchi. Daily and monthly rental plans, well-maintained with helmet and 24x7 roadside assistance.`
      : undefined,
  };
}

export default async function BikeDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pickup?: string; return?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const bike = await getBikeById(id);
  if (!bike) notFound();

  const images = bike.images?.length
    ? bike.images.map((i) => i.image_url)
    : bike.primary_image
    ? [bike.primary_image]
    : [];
  const main =
    images[0] ||
    "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1600&auto=format&fit=crop";

  const monthlyPrice =
    bike.monthly_price || Math.round(bike.daily_price * 15);

  const waText = encodeURIComponent(
    `Hello ${config.businessName}! I am interested in renting the ${bike.name} in Ranchi (Daily/Monthly rental). Could you please share bike availability and booking details?`
  );
  const waUrl = config.isWhatsAppConfigured
    ? `https://wa.me/${config.whatsappNumber}?text=${waText}`
    : "/contact";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-neutral-500">
        <Link href="/" className="hover:text-black">
          Home
        </Link>
        <span>/</span>
        <Link href="/bikes" className="hover:text-black">
          Fleet
        </Link>
        <span>/</span>
        <span className="text-[#9ECB1E]">{bike.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left Column: Visual Media Gallery */}
        <div className="lg:col-span-6 space-y-4">
          {/* Main Bike Photo */}
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-neutral-100 shadow-sm border border-black/10">
            <Image
              src={main}
              alt={bike.name}
              fill
              className="object-cover"
              priority
              sizes="(max-width:1024px) 100vw, 50vw"
            />
            <div className="absolute left-3 top-3 sm:left-4 sm:top-4 flex items-center gap-2">
              <span className="rounded-full bg-[#0C0C0D]/90 px-3 py-1 text-xs font-bold capitalize text-white backdrop-blur-md">
                {bike.category}
              </span>
              <span className="rounded-full bg-[#C6F135] px-3 py-1 text-xs font-extrabold text-black shadow-sm">
                Daily &amp; Monthly
              </span>
            </div>
          </div>

          {/* Secondary Thumbnails if any */}
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2.5">
              {images.slice(0, 4).map((src, i) => (
                <div
                  key={i}
                  className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-black/10 bg-neutral-100"
                >
                  <Image
                    src={src}
                    alt={`${bike.name} photo ${i + 1}`}
                    fill
                    className="object-cover"
                    sizes="25vw"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Pricing, Booking CTA, Specs, Availability */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#0C0C0D] px-3 py-1 text-xs font-semibold capitalize text-white">
                {bike.category}
              </span>
              <span className="rounded-full bg-[#9ECB1E]/20 px-3 py-1 text-xs font-bold text-[#62800d]">
                Verified Available in Ranchi
              </span>
            </div>

            <h1 className="mt-3 font-serif text-2xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
              {bike.name}
            </h1>
            <p className="mt-1 text-xs font-medium text-neutral-600 sm:text-sm">
              {bike.brand} · {bike.model}
              {bike.registration_number ? ` · ${bike.registration_number}` : ""}
            </p>

            {bike.description && (
              <p className="mt-3 text-xs sm:text-sm leading-relaxed text-neutral-700">
                {bike.description}
              </p>
            )}
          </div>

          {/* Transparent Rental Pricing Table (Daily & Monthly) */}
          <div className="rounded-3xl border border-black/10 bg-white p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Rental Plans &amp; Rates
              </span>
              <span className="rounded-full bg-[#C6F135]/25 px-2.5 py-0.5 text-[11px] font-bold text-neutral-900">
                Best Rates in Ranchi
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 border-b border-black/5 pb-4 sm:grid-cols-3">
              <div>
                <p className="text-[11px] sm:text-xs text-neutral-500">Daily Rental</p>
                <p className="text-xl sm:text-2xl font-extrabold text-neutral-900">
                  {formatINR(bike.daily_price)}
                  <span className="text-[11px] font-medium text-neutral-500">/day</span>
                </p>
                <p className="text-[10px] text-neutral-500">24-hour full billing</p>
              </div>

              <div>
                <p className="text-[11px] sm:text-xs text-neutral-500">Monthly Rental</p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#749b10]">
                  {formatINR(monthlyPrice)}
                  <span className="text-[11px] font-medium text-neutral-500">/mo</span>
                </p>
                <p className="text-[10px] text-[#749b10] font-semibold">Save up to 50%</p>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <p className="text-[11px] sm:text-xs text-neutral-500">Refundable Deposit</p>
                <p className="flex items-center gap-1 text-xl sm:text-2xl font-extrabold text-neutral-900">
                  <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5 text-[#9ECB1E]" />
                  {formatINR(bike.security_deposit)}
                </p>
                <p className="text-[10px] text-neutral-500">Refunded at return</p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-neutral-600">
              <span>Hourly option: {formatINR(bike.hourly_price)}/hr</span>
              <span>Zero maintenance fees</span>
            </div>
          </div>

          {/* Action Booking Buttons */}
          <div className="space-y-2.5 pt-1">
            {/* Direct WhatsApp 1-Click Booking */}
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 sm:px-6 sm:py-4 text-sm font-bold text-white shadow-md transition hover:bg-[#20ba59] active:scale-98"
            >
              <MessageCircle className="h-5 w-5 fill-white shrink-0" />
              <span>Book on WhatsApp (Instant Reply)</span>
            </a>

            {/* Direct Call for Quick Handover */}
            <a
              href="tel:+918004994568"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-black/15 bg-white px-5 py-3 sm:px-6 sm:py-3.5 text-xs sm:text-sm font-bold text-neutral-900 shadow-xs transition hover:bg-neutral-50 active:scale-98"
            >
              <PhoneCall className="h-4 w-4 text-[#749b10] shrink-0" />
              <span>Call +91 8004994568 for Quick Booking</span>
            </a>

            {/* Standard Booking Request */}
            <Link
              href={`/book/${bike.id}${
                sp.pickup
                  ? `?pickup=${encodeURIComponent(sp.pickup)}&return=${encodeURIComponent(
                      sp.return || ""
                    )}`
                  : ""
              }`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0C0C0D] px-5 py-3 sm:px-6 sm:py-3.5 text-xs sm:text-sm font-bold text-white transition hover:bg-black active:scale-98"
            >
              <span>Submit Rental Inquiry Online</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] sm:text-xs text-neutral-500">
            <IndianRupee className="h-3.5 w-3.5 shrink-0" /> No online prepayment required. You confirm on
            WhatsApp and pay upon bike delivery.
          </p>

          {/* Key Specifications Grid */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Vehicle Specifications
            </h2>
            <dl className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {(
                [
                  ["Engine", bike.engine_capacity ? `${bike.engine_capacity} cc` : "—", Gauge],
                  ["Mileage", bike.mileage ? `${bike.mileage} km/l*` : "—", Fuel],
                  ["Transmission", bike.transmission || "Manual", Cog],
                  ["Fuel Type", bike.fuel_type || "Petrol", Fuel],
                ] as [string, string, typeof Gauge][]
              ).map(([label, value, Icon]) => {
                const I = Icon;
                return (
                  <div
                    key={label}
                    className="rounded-2xl border border-black/10 bg-white p-3 shadow-sm"
                  >
                    <I className="h-4 w-4 text-neutral-500" />
                    <dt className="mt-1.5 text-[11px] text-neutral-500">{label}</dt>
                    <dd className="font-bold text-sm text-neutral-900">{value}</dd>
                  </div>
                );
              })}
            </dl>
            <p className="mt-2 text-[10px] text-neutral-500">
              * Mileage estimated under normal city &amp; highway conditions in Ranchi.
            </p>
          </div>

          {/* Availability Check Component */}
          <BikeAvailability
            bikeId={bike.id}
            initialPickup={sp.pickup}
            initialReturn={sp.return}
          />
        </div>
      </div>

      {/* Trust & Rental Details: 3-Column Responsive Grid */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Card 1: Complimentary Inclusions */}
        <div className="rounded-3xl border border-black/10 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-neutral-900">
            <Sparkles className="h-4 w-4 text-[#9ECB1E]" />
            <span>Rental Inclusions</span>
          </div>
          <ul className="mt-4 space-y-3 text-xs text-neutral-700">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#9ECB1E] mt-0.5" />
              <span>
                <strong>1 Clean ISI Helmet</strong> included free (Pillion helmet on request)
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#9ECB1E] mt-0.5" />
              <span>
                <strong>Legal Commercial Registration</strong> &amp; valid PUC verified
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#9ECB1E] mt-0.5" />
              <span>
                <strong>24x7 Roadside Assistance</strong> in Ranchi &amp; Patratu Valley
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#9ECB1E] mt-0.5" />
              <span>
                <strong>Sanitized &amp; Inspected</strong> (chain lubed, tire pressure checked)
              </span>
            </li>
          </ul>
        </div>

        {/* Card 2: Convenient Ranchi Pickup Points */}
        <div className="rounded-3xl border border-black/10 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-neutral-900">
            <MapPin className="h-4 w-4 text-[#9ECB1E]" />
            <span>Pickup &amp; Delivery Hubs</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-neutral-600">
            <div className="rounded-xl bg-neutral-50 p-2.5 border border-black/5">
              <p className="font-semibold text-neutral-900">Ranchi Junction</p>
              <p className="text-[10px] text-neutral-500">Railway Station</p>
            </div>
            <div className="rounded-xl bg-neutral-50 p-2.5 border border-black/5">
              <p className="font-semibold text-neutral-900">Lalpur Chowk</p>
              <p className="text-[10px] text-neutral-500">Circular Road</p>
            </div>
            <div className="rounded-xl bg-neutral-50 p-2.5 border border-black/5">
              <p className="font-semibold text-neutral-900">Airport (IXR)</p>
              <p className="text-[10px] text-neutral-500">Hinoo Terminal</p>
            </div>
            <div className="rounded-xl bg-neutral-50 p-2.5 border border-black/5">
              <p className="font-semibold text-neutral-900">Kanke Road</p>
              <p className="text-[10px] text-neutral-500">Near Morabadi</p>
            </div>
            <div className="rounded-xl bg-neutral-50 p-2.5 border border-black/5">
              <p className="font-semibold text-neutral-900">Doranda</p>
              <p className="text-[10px] text-neutral-500">High Court Area</p>
            </div>
            <div className="rounded-xl bg-neutral-50 p-2.5 border border-black/5">
              <p className="font-semibold text-neutral-900">Doorstep Drop</p>
              <p className="text-[10px] text-neutral-500">Across Ranchi City</p>
            </div>
          </div>
        </div>

        {/* Card 3: Rental Terms & Required Documents */}
        <div className="rounded-3xl border border-black/10 bg-white p-5 sm:p-6 shadow-sm md:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-neutral-900">
            <ShieldCheck className="h-4 w-4 text-[#9ECB1E]" />
            <span>Documents &amp; Terms</span>
          </div>
          <div className="mt-4 space-y-2.5 text-xs text-neutral-700">
            <div>
              <p className="font-semibold text-neutral-900">📋 Required at Pickup:</p>
              <p className="mt-0.5 text-neutral-600">Original Driving Licence + Aadhaar card proof.</p>
            </div>
            <div>
              <p className="font-semibold text-neutral-900">💵 Refundable Deposit:</p>
              <p className="mt-0.5 text-neutral-600">Paid via UPI / Cash at handover, refunded on return.</p>
            </div>
            <div>
              <p className="font-semibold text-neutral-900">⚡ Fuel Policy:</p>
              <p className="mt-0.5 text-neutral-600">Sufficient fuel provided to reach nearest petrol pump.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
