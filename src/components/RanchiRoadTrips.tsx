"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Compass,
  MapPin,
  Clock,
  ArrowRight,
  MessageCircle,
  Sparkles,
  Mountain,
  Sun,
  ShieldCheck,
  CheckCircle2,
  Bike as BikeIcon,
} from "lucide-react";
import { RANCHI_ROUTES } from "@/lib/routes";
import { config } from "@/lib/config";
import type { RouteCategory } from "@/types";

export default function RanchiRoadTrips() {
  const [selectedCategory, setSelectedCategory] = useState<RouteCategory>("all");
  const [activeRouteId, setActiveRouteId] = useState<string>("patratu-valley");

  const filteredRoutes =
    selectedCategory === "all"
      ? RANCHI_ROUTES
      : RANCHI_ROUTES.filter((r) => r.category === selectedCategory);

  const categories: { id: RouteCategory; label: string }[] = [
    { id: "all", label: "All Routes" },
    { id: "ghats", label: "Hairpin Ghats" },
    { id: "waterfalls", label: "Twin Waterfalls" },
    { id: "highlands", label: "Highland Plateau" },
    { id: "loop", label: "Expressway Loops" },
  ];

  return (
    <section id="routes" className="relative bg-[#0C0C0D] py-16 text-white sm:py-20">
      {/* Background radial glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 65% 50% at 50% 0%, rgba(198,241,53,0.08), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C6F135]/40 bg-[#C6F135]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C6F135] backdrop-blur-md">
              <Compass className="h-3.5 w-3.5 text-[#C6F135]" />
              <span>Curated Ranchi Riding Escapes</span>
            </div>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Explore Jharkhand on Two Wheels
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-neutral-300">
              Ranchi is the gateway to Eastern India&apos;s most breathtaking motorcycle routes. 
              From the 20+ serpentine hairpin curves of Patratu Valley to the mist-covered pine forests 
              of Netarhat — pick your road and pair it with the perfect ride.
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-md">
            <div className="text-center">
              <span className="block font-mono text-2xl font-bold text-[#C6F135]">4+</span>
              <span className="text-[11px] text-neutral-400">Curated Routes</span>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="text-center">
              <span className="block font-mono text-2xl font-bold text-white">560+</span>
              <span className="text-[11px] text-neutral-400">Kilometers</span>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="text-center">
              <span className="block font-mono text-2xl font-bold text-[#C6F135]">100%</span>
              <span className="text-[11px] text-neutral-400">Rider Tested</span>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-white/10 pb-4">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "bg-[#C6F135] text-black shadow-md shadow-[#C6F135]/30"
                    : "border border-white/10 bg-white/5 text-neutral-300 hover:border-white/20 hover:text-white"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Route Cards Grid */}
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {filteredRoutes.map((route) => {
            const isHighlighted = activeRouteId === route.id;
            const waText = encodeURIComponent(
              `Hello ${config.businessName}! I am planning to ride the "${route.name}" (${route.distanceKm} km). I would like to rent the ${route.recommendedBikeName}. Please check availability!`
            );
            const waUrl = config.isWhatsAppConfigured
              ? `https://wa.me/${config.whatsappNumber}?text=${waText}`
              : "/contact";

            return (
              <article
                key={route.id}
                onMouseEnter={() => setActiveRouteId(route.id)}
                className={`group relative flex flex-col overflow-hidden rounded-3xl border transition-all duration-300 ${
                  isHighlighted
                    ? "border-[#C6F135]/50 bg-[#141518] shadow-xl shadow-black/80 ring-1 ring-[#C6F135]/30"
                    : "border-white/10 bg-[#121316] hover:border-white/20"
                }`}
              >
                {/* Hero Photo & Floating Badges */}
                <div className="relative h-64 w-full overflow-hidden sm:h-72">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={route.imageUrl}
                    alt={route.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121316] via-[#121316]/40 to-transparent" />

                  {/* Top Floating Badge Bar */}
                  <div className="absolute left-4 right-4 top-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                      <MapPin className="h-3.5 w-3.5 text-[#C6F135]" />
                      {route.distanceKm} km round-trip
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                      <Clock className="h-3.5 w-3.5 text-neutral-300" />
                      {route.durationText}
                    </span>
                  </div>

                  {/* Bottom Image Overlay: Elevation & Difficulty */}
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-medium text-neutral-300">
                    <span className="inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 backdrop-blur-sm">
                      <Mountain className="h-3 w-3 text-amber-400" />
                      {route.elevation}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 text-[#C6F135] backdrop-blur-sm font-semibold">
                      <Sparkles className="h-3 w-3" />
                      {route.difficulty}
                    </span>
                  </div>
                </div>

                {/* Card Content Body */}
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h3 className="font-serif text-2xl font-bold tracking-tight text-white group-hover:text-[#C6F135] transition-colors">
                    {route.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#C6F135]">
                    {route.tagline}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                    {route.description}
                  </p>

                  {/* Route Itinerary Milestones Stepper */}
                  <div className="mt-5 rounded-2xl border border-white/5 bg-black/40 p-3.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                      Journey Milestones
                    </span>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                      {route.stops.map((stop, i) => (
                        <span key={stop} className="flex items-center gap-1.5">
                          <span className="rounded-md bg-white/10 px-2 py-1 font-medium text-neutral-200">
                            {stop}
                          </span>
                          {i < route.stops.length - 1 && (
                            <span className="text-neutral-500">→</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Pro Tip Callout */}
                  <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3.5 text-xs text-neutral-300">
                    <Sun className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <div>
                      <strong className="text-amber-300">Rider&apos;s Pro Tip: </strong>
                      {route.proTip}
                    </div>
                  </div>

                  {/* Best Time & Road Condition */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400 border-t border-white/5 pt-3">
                    <span>
                      <strong className="text-neutral-300">Ideal Timing:</strong>{" "}
                      {route.bestTime}
                    </span>
                    <span>
                      <strong className="text-neutral-300">Tarmac:</strong>{" "}
                      {route.roadCondition}
                    </span>
                  </div>

                  {/* Recommended Bike & Action Box */}
                  <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#C6F135]/30 bg-[#C6F135]/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#C6F135]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Recommended Ride
                      </span>
                      <h4 className="mt-1 font-bold text-white text-base">
                        {route.recommendedBikeName}
                      </h4>
                      <p className="text-xs text-neutral-300">
                        ₹{route.recommendedBikePrice}/day · {route.recommendedBikeCategory}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/book/${route.recommendedBikeId}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#C6F135] px-4 py-2 text-xs font-bold text-black transition hover:brightness-95"
                      >
                        Rent For Route
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Inquire about ${route.name} on WhatsApp`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#C6F135]/50 bg-black/60 px-3 py-2 text-xs font-semibold text-[#C6F135] transition hover:bg-white/10"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom Trust Assurance Strip */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#121316] p-6 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#C6F135]/10 text-[#C6F135]">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <h4 className="text-sm font-bold text-white">
                Ranchi Rides Route Guarantee
              </h4>
              <p className="text-xs text-neutral-400">
                All touring bikes include a 21-point safety pre-check, emergency tool kit &amp; optional dual helmets.
              </p>
            </div>
          </div>

          <Link
            href="/bikes"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/10 hover:border-white/40"
          >
            <BikeIcon className="h-4 w-4 text-[#C6F135]" />
            View Full Fleet ({filteredRoutes.length} Route Matches)
          </Link>
        </div>
      </div>
    </section>
  );
}
