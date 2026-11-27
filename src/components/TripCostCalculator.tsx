"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bike as BikeIcon,
  Calculator,
  Compass,
  Fuel,
  IndianRupee,
  Info,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Zap,
  ArrowRight,
  Clock,
  Gauge,
} from "lucide-react";
import type { BikeCategory, PricingType } from "@/types";
import {
  BIKE_PROFILES,
  PRESET_TRIPS,
  RANCHI_PETROL_PRICE_PER_LITRE,
  calculateTripEstimate,
  buildCalculatorWhatsAppUrl,
} from "@/lib/calculator";
import { formatINR } from "@/lib/format";

const CATEGORIES: BikeCategory[] = [
  "scooter",
  "commuter",
  "cruiser",
  "sports",
  "adventure",
];

export default function TripCostCalculator({
  initialCategory = "cruiser",
}: {
  initialCategory?: BikeCategory;
}) {
  const [selectedCategory, setSelectedCategory] =
    useState<BikeCategory>(initialCategory);
  const [pricingType, setPricingType] = useState<PricingType>("hourly");
  const [durationHours, setDurationHours] = useState<number>(8);
  const [durationDays, setDurationDays] = useState<number>(1);
  const [distanceKm, setDistanceKm] = useState<number>(80);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("patratu");

  const durationInputId = useId();
  const distanceInputId = useId();

  // Effective duration hours based on active pricing mode
  const effectiveHours = pricingType === "hourly" ? durationHours : durationDays * 24;

  const estimate = useMemo(() => {
    return calculateTripEstimate({
      category: selectedCategory,
      pricingType,
      durationHours: effectiveHours,
      distanceKm,
    });
  }, [selectedCategory, pricingType, effectiveHours, distanceKm]);

  const activeProfile = BIKE_PROFILES[selectedCategory];

  const handleSelectPreset = (presetId: string) => {
    const preset = PRESET_TRIPS.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(presetId);
    setSelectedCategory(preset.recommendedCategory);
    setPricingType(preset.pricingType);
    setDistanceKm(preset.distanceKm);
    if (preset.pricingType === "hourly") {
      setDurationHours(preset.recommendedDurationHours);
    } else {
      setDurationDays(Math.max(1, Math.round(preset.recommendedDurationHours / 24)));
    }
  };

  const selectedPreset = PRESET_TRIPS.find((p) => p.id === selectedPresetId);
  const waUrl = buildCalculatorWhatsAppUrl(estimate, selectedPreset?.name);

  return (
    <section id="cost-estimator" className="relative overflow-hidden bg-[#0C0C0D] py-16 text-white sm:py-20">
      {/* Background ambient neon glow effects */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 20% 10%, rgba(198,241,53,0.08), transparent 70%), radial-gradient(ellipse 50% 50% at 85% 85%, rgba(198,241,53,0.06), transparent 60%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C6F135]/40 bg-[#C6F135]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#C6F135] backdrop-blur-md">
              <Calculator className="h-3.5 w-3.5" />
              <span>Smart Cost & Range Estimator</span>
            </div>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Calculate Your Trip Budget
            </h2>
            <p className="mt-3 max-w-2xl text-base text-neutral-300">
              100% transparent pricing before you ride. Plan your duration, distance, and fuel costs with real Ranchi rates — no hidden charges, ever.
            </p>
          </div>

          {/* Fuel Price Live Badge */}
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 backdrop-blur-md">
            <Fuel className="h-4 w-4 text-[#C6F135]" />
            <div className="text-xs">
              <span className="text-neutral-400">Ranchi Petrol Rate: </span>
              <span className="font-mono font-bold text-white">
                ₹{RANCHI_PETROL_PRICE_PER_LITRE.toFixed(2)}/L
              </span>
            </div>
          </div>
        </div>

        {/* Preset Trip Quick Select */}
        <div className="mt-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Quick Route Presets:
          </span>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {PRESET_TRIPS.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`group flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    isSelected
                      ? "border-[#C6F135] bg-[#C6F135] text-black shadow-lg shadow-[#C6F135]/25"
                      : "border-white/15 bg-white/5 text-neutral-300 hover:border-white/30 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Compass
                    className={`h-3.5 w-3.5 ${
                      isSelected ? "text-black" : "text-[#C6F135]"
                    }`}
                  />
                  <span>{preset.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isSelected
                        ? "bg-black/15 text-black"
                        : "bg-white/10 text-neutral-400"
                    }`}
                  >
                    {preset.distanceKm} km
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Calculator Grid */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Controls Panel (7 Cols) */}
          <div className="space-y-8 rounded-3xl border border-white/10 bg-[#121316] p-6 sm:p-8 lg:col-span-7">
            {/* 1. Category Selection Tabs */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400">
                1. Select Vehicle Class
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                {CATEGORIES.map((cat) => {
                  const p = BIKE_PROFILES[cat];
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setSelectedPresetId("");
                      }}
                      className={`flex flex-col items-center justify-between rounded-2xl border p-3.5 text-center transition ${
                        isSelected
                          ? "border-[#C6F135] bg-[#C6F135]/15 text-white ring-1 ring-[#C6F135]"
                          : "border-white/10 bg-white/5 text-neutral-400 hover:border-white/20 hover:text-white"
                      }`}
                    >
                      <BikeIcon
                        className={`h-5 w-5 ${
                          isSelected ? "text-[#C6F135]" : "text-neutral-400"
                        }`}
                      />
                      <span className="mt-2 text-xs font-bold capitalize text-white">
                        {p.name.split(" ")[0]}
                      </span>
                      <span className="mt-0.5 text-[10px] font-semibold text-[#C6F135]">
                        ~{p.mileageKmPerLitre} km/L
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Category Meta */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-black/40 px-4 py-2.5 text-xs text-neutral-300">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">
                    {activeProfile.name}:
                  </span>
                  <span className="text-neutral-400">
                    {activeProfile.popularModel}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px]">
                  <span>₹{activeProfile.hourlyPrice}/hr</span>
                  <span>·</span>
                  <span>₹{activeProfile.dailyPrice}/day</span>
                </div>
              </div>
            </div>

            {/* 2. Duration Selector */}
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor={durationInputId} className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  2. Rental Duration
                </label>
                {/* Hourly vs Daily Toggle */}
                <div className="flex rounded-full border border-white/15 bg-black/60 p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setPricingType("hourly");
                      setSelectedPresetId("");
                    }}
                    className={`rounded-full px-3 py-1 font-semibold transition ${
                      pricingType === "hourly"
                        ? "bg-[#C6F135] text-black shadow-sm"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    Hourly
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPricingType("daily");
                      setSelectedPresetId("");
                    }}
                    className={`rounded-full px-3 py-1 font-semibold transition ${
                      pricingType === "daily"
                        ? "bg-[#C6F135] text-black shadow-sm"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    Daily
                  </button>
                </div>
              </div>

              {pricingType === "hourly" ? (
                <div className="mt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-neutral-300">Hours needed:</span>
                    <span className="font-mono text-2xl font-bold text-white">
                      {durationHours}{" "}
                      <span className="text-xs font-normal text-neutral-400">
                        {durationHours === 1 ? "Hour" : "Hours"}
                      </span>
                    </span>
                  </div>
                  <input
                    id={durationInputId}
                    type="range"
                    min="1"
                    max="24"
                    step="1"
                    value={durationHours}
                    onChange={(e) => {
                      setDurationHours(Number(e.target.value));
                      setSelectedPresetId("");
                    }}
                    className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-neutral-800 accent-[#C6F135]"
                  />
                  <div className="mt-1 flex justify-between text-[10px] text-neutral-500">
                    <span>1 hour</span>
                    <span>8 hrs (Day Trip)</span>
                    <span>16 hrs</span>
                    <span>24 hrs</span>
                  </div>
                </div>
              ) : (
                <div className="mt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-neutral-300">Days needed:</span>
                    <span className="font-mono text-2xl font-bold text-white">
                      {durationDays}{" "}
                      <span className="text-xs font-normal text-neutral-400">
                        {durationDays === 1 ? "Day" : "Days"}
                      </span>
                    </span>
                  </div>
                  <input
                    id={durationInputId}
                    type="range"
                    min="1"
                    max="7"
                    step="1"
                    value={durationDays}
                    onChange={(e) => {
                      setDurationDays(Number(e.target.value));
                      setSelectedPresetId("");
                    }}
                    className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-neutral-800 accent-[#C6F135]"
                  />
                  <div className="mt-1 flex justify-between text-[10px] text-neutral-500">
                    <span>1 Day</span>
                    <span>2 Days (Weekend)</span>
                    <span>4 Days</span>
                    <span>7 Days (Weekly)</span>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Estimated Distance Slider */}
            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor={distanceInputId} className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  3. Planned Trip Distance
                </label>
                <div className="flex items-baseline gap-1">
                  <span className="font-mono text-2xl font-bold text-white">
                    {distanceKm}
                  </span>
                  <span className="text-xs font-semibold text-[#C6F135]">KM</span>
                </div>
              </div>
              <input
                id={distanceInputId}
                type="range"
                min="10"
                max="500"
                step="5"
                value={distanceKm}
                onChange={(e) => {
                  setDistanceKm(Number(e.target.value));
                  setSelectedPresetId("");
                }}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-neutral-800 accent-[#C6F135]"
              />
              <div className="mt-1 flex justify-between text-[10px] text-neutral-500">
                <span>10 km (City)</span>
                <span>80 km (Patratu)</span>
                <span>200 km</span>
                <span>350 km (Netarhat)</span>
                <span>500 km</span>
              </div>
            </div>
          </div>

          {/* Live Breakdown Card (5 Cols) */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#C6F135]/30 bg-gradient-to-b from-[#181a1f] to-[#101114] p-6 sm:p-8 shadow-2xl lg:col-span-5">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#C6F135]">
                    Estimated Trip Outlay
                  </span>
                  <h3 className="mt-0.5 text-lg font-bold text-white">
                    {estimate.categoryName}
                  </h3>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/50 px-3 py-1.5 text-right">
                  <span className="block text-[10px] text-neutral-400">Eff. Rate</span>
                  <span className="font-mono text-sm font-bold text-[#C6F135]">
                    ~₹{estimate.costPerKm}/km
                  </span>
                </div>
              </div>

              {/* Itemized Table */}
              <div className="mt-6 space-y-4 text-sm">
                {/* Base Rent */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-neutral-400" />
                    <span className="text-neutral-300">
                      Base Rental ({estimate.durationText})
                    </span>
                  </div>
                  <span className="font-mono font-bold text-white">
                    {formatINR(estimate.rentalAmount)}
                  </span>
                </div>

                {/* Estimated Fuel */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Fuel className="h-4 w-4 text-[#C6F135]" />
                    <div>
                      <span className="text-neutral-300">Estimated Petrol</span>
                      <span className="block text-[11px] text-neutral-500">
                        {estimate.fuelLitres} L @ ~₹{RANCHI_PETROL_PRICE_PER_LITRE.toFixed(0)}/L (~{activeProfile.mileageKmPerLitre} km/L)
                      </span>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-white">
                    {formatINR(estimate.fuelCost)}
                  </span>
                </div>

                {/* Refundable Deposit */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-neutral-400" />
                    <div>
                      <span className="text-neutral-300">Security Deposit</span>
                      <span className="block text-[11px] text-[#C6F135]">
                        100% Refundable on return
                      </span>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-neutral-300">
                    {formatINR(estimate.securityDeposit)}
                  </span>
                </div>
              </div>

              {/* Divider */}
              <div className="my-6 border-t border-white/10" />

              {/* Net Trip Cost Summary Box */}
              <div className="rounded-2xl border border-[#C6F135]/40 bg-[#C6F135]/10 p-4">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-xs font-semibold text-neutral-300">
                      Net Total Expense:
                    </span>
                    <span className="block text-[11px] text-neutral-400">
                      Rental + Estimated Petrol
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-3xl font-extrabold text-[#C6F135]">
                      {formatINR(estimate.netTripCost)}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs text-neutral-400">
                  <span>Initial Handover Total:</span>
                  <span className="font-mono font-semibold text-white">
                    {formatINR(estimate.totalInitialOutlay)}{" "}
                    <span className="text-[10px] text-neutral-400">(incl. deposit)</span>
                  </span>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-8 space-y-3">
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C6F135] py-3.5 text-sm font-bold text-black transition hover:brightness-95 active:scale-98 shadow-lg shadow-[#C6F135]/25"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Book This Ride on WhatsApp</span>
                </a>
              )}

              <Link
                href={`/bikes?category=${selectedCategory}`}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 py-3 text-xs font-semibold text-neutral-300 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
              >
                <span>View {activeProfile.name} Models in Fleet</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              {/* Honest Fuel Transparency Footnote */}
              <p className="pt-2 text-center text-[10px] leading-relaxed text-neutral-500">
                <Info className="inline h-3 w-3 mr-1 text-neutral-400" />
                Bikes are issued with a recorded fuel mark and returned at the same level. Petrol calculations are accurate estimates based on standard ARAI & highway mileage.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
