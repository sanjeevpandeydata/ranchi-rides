"use client";
import dynamic from "next/dynamic";

// Client wrapper: `ssr: false` is only allowed in a Client Component,
// so Server Components (home / bike detail) import this wrapper instead.
const BikeShowcase3D = dynamic(() => import("./BikeShowcase3D"), {
  ssr: false,
  loading: () => <div className="min-h-[300px] animate-pulse rounded-3xl bg-[#17181A]" />,
});

export default BikeShowcase3D;
