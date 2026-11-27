"use client";

import { useMemo } from "react";
import {
  X,
  Sun,
  Moon,
  Cloud,
  CloudRain,
  Compass,
  Wind,
  ShieldCheck,
  Sparkles,
  Zap,
  Calendar,
  Clock,
  ArrowRight,
  Flame,
} from "lucide-react";
import { HourlyWeatherPoint, RanchiWeatherData } from "@/lib/weather";
import Link from "next/link";

interface RiderWeatherModalProps {
  isOpen: boolean;
  onClose: () => void;
  weather: RanchiWeatherData;
  selectedHour: number | null;
  onSelectHour: (hour: number) => void;
}

export default function RiderWeatherModal({
  isOpen,
  onClose,
  weather,
  selectedHour,
  onSelectHour,
}: RiderWeatherModalProps) {
  const forecast = weather.dayForecast;

  // Selected or current hour point
  const activeHourPoint = useMemo(() => {
    const targetHour = selectedHour !== null ? selectedHour : weather.ranchiHour;
    return (
      forecast.hourly.find((pt) => pt.hour === targetHour) ||
      forecast.hourly[0]
    );
  }, [forecast.hourly, selectedHour, weather.ranchiHour]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      {/* Dark backdrop blur */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal card */}
      <div className="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/20 bg-[#121316] text-white shadow-2xl shadow-black/90">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7 sm:py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#C6F135]/15 text-[#C6F135]">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white sm:text-lg">
                  Ranchi Rider&apos;s 24-Hour Weather Outlook
                </h3>
                <span className="rounded-full bg-[#C6F135]/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#C6F135] uppercase">
                  Live Telemetry
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                {weather.city} · {weather.region} (~651m Plateau) · {forecast.dateLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-neutral-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close weather modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-7">
          {/* Top 4 Quick Metric Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
              <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                Ride Comfort Score
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-mono text-2xl font-extrabold text-[#C6F135] sm:text-3xl">
                  {forecast.overallScore}
                </span>
                <span className="text-xs text-neutral-400">/ 10</span>
              </div>
              <span className="mt-1 block text-[11px] text-neutral-300">
                Prime cornering &amp; touring
              </span>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
              <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                Daily Temp Range
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-mono text-2xl font-extrabold text-white sm:text-3xl">
                  {forecast.lowTempC}°–{forecast.highTempC}°
                </span>
                <span className="text-xs text-neutral-400">C</span>
              </div>
              <span className="mt-1 block text-[11px] text-neutral-300">
                Current: {weather.tempC}°C ({weather.timeOfDay})
              </span>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
              <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                Road Surface Traction
              </span>
              <div className="mt-1 flex items-center gap-1.5 text-base font-bold text-white sm:text-lg">
                <ShieldCheck className="h-4 w-4 text-[#C6F135]" />
                <span>{forecast.roadGripAdvisory}</span>
              </div>
              <span className="mt-1 block text-[11px] text-neutral-300">
                Dry tarmac, high tire grip
              </span>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
              <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                Wind &amp; Visibility
              </span>
              <div className="mt-1 flex items-center gap-1.5 text-base font-bold text-white sm:text-lg">
                <Wind className="h-4 w-4 text-[#C6F135]" />
                <span>{forecast.windAdvisory.split("·")[0]}</span>
              </div>
              <span className="mt-1 block text-[11px] text-neutral-300">
                Clear 10+ km highway view
              </span>
            </div>
          </div>

          {/* Prime Riding Windows Banner */}
          <div className="rounded-2xl border border-[#C6F135]/30 bg-gradient-to-r from-[#C6F135]/15 via-black/40 to-black/60 p-4 sm:p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C6F135]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Recommended Departure Windows Today
                </span>
                <div className="mt-2 flex flex-wrap gap-2.5">
                  {forecast.bestRidingWindows.map((win, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3.5 py-1 text-xs text-white"
                    >
                      <Clock className="h-3.5 w-3.5 text-[#C6F135]" />
                      <span>{win}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Link
                href="/routes"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#C6F135] px-3.5 py-1.5 text-xs font-bold text-black shadow-md transition hover:scale-105 sm:self-center"
              >
                <span>View Patratu Routes</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* 24-Hour Interactive Timeline Scrubber Strip */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-white">
                  24-Hour Ride Timeline Simulator
                </h4>
                <span className="text-xs text-neutral-400">
                  (Tap any hour to simulate 3D atmosphere)
                </span>
              </div>

              {selectedHour !== null && (
                <button
                  type="button"
                  onClick={() => onSelectHour(weather.ranchiHour)}
                  className="text-xs font-semibold text-[#C6F135] hover:underline"
                >
                  Reset to Live Time ({weather.ranchiTime})
                </button>
              )}
            </div>

            {/* Horizontal Timeline Scroll Bar */}
            <div className="flex gap-2 overflow-x-auto pb-2 pt-1 scrollbar-thin">
              {forecast.hourly.map((item) => {
                const isSelected =
                  selectedHour === item.hour ||
                  (selectedHour === null && item.hour === weather.ranchiHour);
                const isCurrentTime = item.hour === weather.ranchiHour;

                return (
                  <button
                    key={item.hour}
                    type="button"
                    onClick={() => onSelectHour(item.hour)}
                    className={`flex flex-col items-center justify-between min-w-[72px] sm:min-w-[80px] rounded-2xl border p-2.5 transition active:scale-95 ${
                      isSelected
                        ? item.period === "sunset"
                          ? "border-[#F97316] bg-[#F97316]/20 shadow-md shadow-[#F97316]/20 ring-1 ring-[#F97316]"
                          : item.period === "day"
                          ? "border-white bg-white/20 shadow-md ring-1 ring-white"
                          : "border-[#C6F135] bg-[#C6F135]/20 shadow-md shadow-[#C6F135]/20 ring-1 ring-[#C6F135]"
                        : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10"
                    }`}
                  >
                    <span className="text-[11px] font-bold text-neutral-300">
                      {item.timeLabel}
                    </span>

                    <div className="my-2 text-base">
                      {item.icon === "sunset" ? (
                        <span className="text-amber-400">🌅</span>
                      ) : item.icon === "sun" ? (
                        <span className="text-yellow-400">☀️</span>
                      ) : item.icon === "rain" ? (
                        <span className="text-blue-400">🌧️</span>
                      ) : (
                        <span className="text-neutral-300">🌙</span>
                      )}
                    </div>

                    <span className="font-mono text-sm font-bold text-white">
                      {item.tempC}°C
                    </span>

                    <span
                      className={`mt-1.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                        item.isGoldenHour
                          ? "bg-amber-500/30 text-amber-300"
                          : item.isPeakComfort
                          ? "bg-[#C6F135]/25 text-[#C6F135]"
                          : "bg-white/10 text-neutral-400"
                      }`}
                    >
                      {isCurrentTime
                        ? "NOW"
                        : item.isGoldenHour
                        ? "SUNSET"
                        : `${item.rideQualityScore}★`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Hour Detailed Inspector Card */}
          <div className="rounded-2xl border border-white/15 bg-black/60 p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif text-xl font-bold text-white sm:text-2xl">
                    {activeHourPoint.timeLabel} — {activeHourPoint.condition}
                  </span>
                  <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-white">
                    {activeHourPoint.tempC}°C
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#C6F135] font-medium">
                  💡 {activeHourPoint.riderTip}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelectHour(activeHourPoint.hour);
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20 active:scale-95"
              >
                <Zap className="h-3.5 w-3.5 text-[#C6F135]" />
                <span>Simulate Atmosphere in 3D</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
