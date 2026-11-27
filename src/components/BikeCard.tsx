"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Fuel, Gauge, ArrowRight } from "lucide-react";
import type { Bike } from "@/types";
import { formatINR } from "@/lib/format";

/**
 * Bike card with a subtle mouse-move 3D tilt. Tilt is disabled on
 * touch devices and when the user prefers reduced motion.
 */
export default function BikeCard({ bike }: { bike: Bike }) {
  const img =
    bike.primary_image ||
    "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1200&auto=format&fit=crop";
  const ref = useRef<HTMLElement>(null);
  const [tilt, setTilt] = useState("perspective(900px) rotateX(0deg) rotateY(0deg)");
  const enabled = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;

  const onMove = (e: React.MouseEvent) => {
    if (!enabled() || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 8;
    setTilt(`perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`);
  };

  const monthly = bike.monthly_price || Math.round(bike.daily_price * 15);

  return (
    <article
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setTilt("perspective(900px) rotateX(0deg) rotateY(0deg)")}
      style={{
        transform: tilt,
        transformStyle: "preserve-3d",
        transition: "transform 0.15s ease-out",
      }}
      className="group overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-shadow hover:shadow-lg"
    >
      <Link href={`/bikes/${bike.id}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
          <Image
            src={img}
            alt={bike.name}
            fill
            className="object-cover transition duration-500 group-hover:scale-105"
            sizes="(max-width:768px) 100vw, 33vw"
          />
          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            <span className="rounded-full bg-[#0C0C0D]/90 px-3 py-1 text-xs font-semibold capitalize text-white backdrop-blur-md">
              {bike.category}
            </span>
            <span className="rounded-full bg-[#C6F135] px-2.5 py-0.5 text-[10px] font-extrabold text-black shadow-sm">
              Daily &amp; Monthly
            </span>
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold leading-tight text-neutral-900 group-hover:text-black">
                {bike.name}
              </h3>
              <p className="text-xs text-neutral-500">
                {bike.brand} · {bike.model}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-3 text-xs text-neutral-600">
            {bike.engine_capacity ? (
              <span className="inline-flex items-center gap-1">
                <Gauge className="h-3.5 w-3.5" />
                {bike.engine_capacity} cc
              </span>
            ) : null}
            {bike.mileage ? (
              <span className="inline-flex items-center gap-1">
                <Fuel className="h-3.5 w-3.5" />
                {bike.mileage} km/l
              </span>
            ) : null}
            <span>{bike.transmission || "Manual"}</span>
          </div>

          <div className="mt-4 flex items-end justify-between border-t border-black/5 pt-4">
            <div>
              <div className="flex items-baseline gap-2">
                <p className="text-lg font-extrabold text-neutral-900">
                  {formatINR(bike.daily_price)}
                  <span className="text-xs font-normal text-neutral-500">/day</span>
                </p>
                <p className="text-xs font-bold text-[#749b10]">
                  {formatINR(monthly)}
                  <span className="text-[10px] font-normal text-neutral-500">/mo</span>
                </p>
              </div>
              <p className="mt-0.5 text-[11px] text-neutral-500">
                Hourly: {formatINR(bike.hourly_price)}/hr · Deposit {formatINR(bike.security_deposit)}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0C0C0D] px-3.5 py-1.5 text-xs font-bold text-white transition group-hover:bg-black">
              Rent <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
