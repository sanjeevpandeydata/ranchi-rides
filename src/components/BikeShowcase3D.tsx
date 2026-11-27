"use client";
import { Suspense, useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Bike as BikeIcon } from "lucide-react";
import Bike3D from "./Bike3D";

function CameraRig() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  useEffect(() => {
    const aspect = size.width / size.height;
    camera.position.set(0, 1.35, aspect < 1 ? 5.6 : aspect < 1.4 ? 4.6 : aspect < 2 ? 3.9 : 3.6);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

export const BIKE_COLOURS = [
  { name: "Lime", value: "#C6F135" },
  { name: "Orange", value: "#F97316" },
  { name: "Gold", value: "#C9A227" },
  { name: "Red", value: "#DC2626" },
  { name: "Charcoal", value: "#2A2A2E" },
] as const;

export default function BikeShowcase3D({
  height = 420,
  defaultColor = "#C6F135",
}: {
  height?: number;
  defaultColor?: string;
}) {
  const [color, setColor] = useState(defaultColor);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebgl(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setWebgl(false);
    }
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  if (webgl === false) {
    return (
      <div className="grid place-items-center rounded-3xl bg-[#0C0C0D] px-6 text-center" style={{ height }}>
        <div>
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full ring-1 ring-[#C6F135]/50">
            <BikeIcon className="h-6 w-6 text-[#C6F135]" />
          </span>
          <p className="mt-3 text-sm font-semibold text-white">3D preview unavailable on this device</p>
          <p className="mt-1 text-xs text-neutral-400">The photo above shows the actual bike.</p>
        </div>
      </div>
    );
  }
  if (webgl === null) {
    return <div className="animate-pulse rounded-3xl bg-[#17181A]" style={{ height }} aria-label="Loading 3D preview" />;
  }

  return (
    <>
      <div className="overflow-hidden rounded-3xl bg-[#0C0C0D]">
        <div style={{ height }} className="relative">
          <Canvas dpr={[1, 1.75]} camera={{ position: [0, 1.35, 3.6], fov: 36 }} gl={{ antialias: true, alpha: false }}>
            <CameraRig />
            <color attach="background" args={["#0C0C0D"]} />
            <ambientLight intensity={1.5} />
            <directionalLight position={[5, 7, 5]} intensity={3.2} />
            <directionalLight position={[-5, 4, -4]} intensity={1.6} color={color} />
            <directionalLight position={[0, 3, -6]} intensity={1.1} color="#ffffff" />
            <spotLight position={[0, 6, 2]} angle={0.55} penumbra={0.6} intensity={100} color="#ffffff" />
            <spotLight position={[-3, 3, 3]} angle={0.5} penumbra={0.7} intensity={55} color="#ffe9a8" />
            <pointLight position={[2, 1.5, 3]} intensity={14} color="#ffffff" />
            <Suspense fallback={null}>
              <mesh position={[0, -0.11, 0]}>
                <cylinderGeometry args={[1.5, 1.55, 0.06, 64]} />
                <meshStandardMaterial color="#232327" roughness={0.35} metalness={0.6} />
              </mesh>
              <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.42, 1.5, 64]} />
                <meshBasicMaterial color={color} transparent opacity={1} />
              </mesh>
              <Bike3D tankColor={color} spin={!reducedMotion} speed={0.9} engineVibe={!reducedMotion} />
              <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.05, 1.16, 64]} />
                <meshBasicMaterial color={color} transparent opacity={0.85} />
              </mesh>
              <ContactShadows position={[0, -0.05, 0]} opacity={0.55} scale={5} blur={2.2} far={2} />
            </Suspense>
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              target={[0, 0.7, 0]}
              autoRotate={!reducedMotion}
              autoRotateSpeed={0.9}
              minPolarAngle={Math.PI / 3}
              maxPolarAngle={Math.PI / 2}
            />
          </Canvas>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-white/10 px-4 py-3">
          <span className="text-xs text-neutral-500">Colour</span>
          <div className="ml-auto flex items-center gap-2" role="group" aria-label="Bike colour">
            {BIKE_COLOURS.map((c) => (
              <button
                key={c.value}
                type="button"
                aria-label={`Colour ${c.name}`}
                aria-pressed={color === c.value}
                onClick={() => setColor(c.value)}
                className={`h-5 w-5 rounded-full border transition ${color === c.value ? "border-white scale-110" : "border-white/25"}`}
                style={{ backgroundColor: c.value }}
              />
            ))}
            <span className="ml-1 text-xs text-neutral-500">{BIKE_COLOURS.find((c) => c.value === color)?.name}</span>
          </div>
        </div>
      </div>
      <p className="mt-2 text-xs text-neutral-500">Stylised 3D preview — drag to rotate, tap a colour to repaint the tank. The photo above shows the actual bike.</p>
    </>
  );
}
