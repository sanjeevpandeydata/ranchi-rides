"use client";
import dynamic from "next/dynamic";

const Hero3DExperience = dynamic(() => import("./Hero3DExperience"), {
  ssr: false,
  loading: () => (
    <div className="relative h-[420px] w-full animate-pulse rounded-3xl border border-white/10 bg-[#121316] p-6 sm:h-[480px] lg:h-[520px]">
      <div className="flex h-full flex-col items-center justify-center text-center">
        <div className="h-12 w-12 rounded-full border-2 border-[#C6F135]/40 border-t-[#C6F135] animate-spin" />
        <p className="mt-4 text-sm font-semibold text-white">Initializing 3D Simulation...</p>
        <p className="mt-1 text-xs text-neutral-400">Loading procedural vehicle geometry &amp; physics</p>
      </div>
    </div>
  ),
});

export default Hero3DExperience;
