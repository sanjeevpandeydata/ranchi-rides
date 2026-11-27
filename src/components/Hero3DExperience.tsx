"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls, Sparkles } from "@react-three/drei";
import {
  Compass,
  Gauge,
  Sparkles as SparklesIcon,
  RotateCw,
  Zap,
  Volume2,
  VolumeX,
  Bike as BikeIcon,
  MousePointerClick,
  Video,
  Eye,
  Flame,
  Camera,
  Moon,
  SunMedium,
  Box,
} from "lucide-react";
import * as THREE from "three";
import Bike3D from "./Bike3D";
import { SuperbikeAudioEngine } from "@/lib/engineAudio";
import { getRanchiWeatherSnapshot, RanchiWeatherData } from "@/lib/weather";
import RiderWeatherModal from "./RiderWeatherModal";

export const HERO_COLOURS = [
  { name: "Lime", value: "#C6F135" },
  { name: "Orange", value: "#F97316" },
  { name: "Gold", value: "#C9A227" },
  { name: "Red", value: "#DC2626" },
  { name: "Charcoal", value: "#2A2A2E" },
] as const;

const RIDE_HEADING = Math.PI / 2 - 0.25;

export type AtmosphereMode = "night" | "sunset" | "studio";

interface AtmosphereConfig {
  name: string;
  bgColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  sparklesColor: string;
  sparklesCount: number;
  roadAsphalt: string;
  roadGuardrail: (color: string) => string;
  roadDashes: string;
  roadReflector: string;
  roadHeadlight: string;
  turntableHalo: (color: string) => string;
}

export const ATMOSPHERES: Record<AtmosphereMode, AtmosphereConfig> = {
  night: {
    name: "Cyber Night",
    bgColor: "#0C0C0D",
    fogColor: "#0C0C0D",
    fogNear: 4.5,
    fogFar: 14,
    sparklesColor: "#C6F135",
    sparklesCount: 40,
    roadAsphalt: "#0a0b0e",
    roadGuardrail: (c) => c,
    roadDashes: "#ffffff",
    roadReflector: "#ffe066",
    roadHeadlight: "#d4f1ff",
    turntableHalo: (c) => c,
  },
  sunset: {
    name: "Golden Sunset",
    bgColor: "#1a0f12",
    fogColor: "#201216",
    fogNear: 5.0,
    fogFar: 16,
    sparklesColor: "#ffbb44",
    sparklesCount: 35,
    roadAsphalt: "#150f14",
    roadGuardrail: () => "#f97316",
    roadDashes: "#fff3e0",
    roadReflector: "#ffaa33",
    roadHeadlight: "#ffe8cc",
    turntableHalo: () => "#f97316",
  },
  studio: {
    name: "Studio Light",
    bgColor: "#141518",
    fogColor: "#141518",
    fogNear: 6.0,
    fogFar: 18,
    sparklesColor: "#e2e8f0",
    sparklesCount: 12,
    roadAsphalt: "#101114",
    roadGuardrail: () => "#64748b",
    roadDashes: "#e2e8f0",
    roadReflector: "#94a3b8",
    roadHeadlight: "#ffffff",
    turntableHalo: () => "#94a3b8",
  },
};

/** Dynamic multi-source atmosphere lighting rig */
function AtmosphereLighting({
  atmosphere,
  accentColor,
}: {
  atmosphere: AtmosphereMode;
  accentColor: string;
}) {
  if (atmosphere === "sunset") {
    return (
      <>
        {/* Warm dusk ambient glow */}
        <ambientLight intensity={1.8} color="#5e3843" />
        {/* Low setting golden sun */}
        <directionalLight position={[8, 3.8, 4]} intensity={5.5} color="#ff9e3b" />
        {/* Crimson / orange horizon fill */}
        <directionalLight position={[-7, 4, -4]} intensity={1.4} color="#e0533c" />
        {/* Backlit golden rim light along bike silhouette */}
        <directionalLight position={[0, 4, -6]} intensity={3.2} color="#ffbe53" />
        {/* Golden atmospheric spotlights */}
        <spotLight
          position={[0, 7, 3]}
          angle={0.65}
          penumbra={0.8}
          intensity={85}
          color="#ffb356"
        />
        <spotLight
          position={[-4, 3, 3]}
          angle={0.5}
          penumbra={0.8}
          intensity={50}
          color="#f43f5e"
        />
      </>
    );
  }

  if (atmosphere === "studio") {
    return (
      <>
        {/* High CRI pure white studio ambient */}
        <ambientLight intensity={2.2} color="#ffffff" />
        {/* Overhead softbox key light */}
        <directionalLight position={[0, 10, 0]} intensity={4.8} color="#ffffff" />
        {/* 45-degree front fill light */}
        <directionalLight position={[6, 7, 5]} intensity={3.2} color="#f1f5f9" />
        {/* Dual lateral kickers for edge definition */}
        <directionalLight position={[-6, 5, -4]} intensity={2.4} color="#ffffff" />
        <directionalLight position={[0, 4, -6]} intensity={2.2} color="#ffffff" />
        {/* Crisp overhead spotlight */}
        <spotLight
          position={[0, 8, 2]}
          angle={0.55}
          penumbra={0.7}
          intensity={110}
          color="#ffffff"
        />
        <spotLight
          position={[-3, 4, 3]}
          angle={0.45}
          penumbra={0.9}
          intensity={40}
          color="#e2e8f0"
        />
      </>
    );
  }

  // "night" default
  return (
    <>
      <ambientLight intensity={1.4} />
      <directionalLight position={[6, 8, 4]} intensity={3.5} />
      <directionalLight position={[-6, 5, -4]} intensity={0.35} color={accentColor} />
      <directionalLight position={[0, 4, -6]} intensity={1.2} color="#ffffff" />
      <spotLight
        position={[0, 7, 3]}
        angle={0.6}
        penumbra={0.7}
        intensity={90}
        color="#ffffff"
      />
      <spotLight
        position={[-4, 3, 3]}
        angle={0.5}
        penumbra={0.8}
        intensity={50}
        color="#ffe6b0"
      />
    </>
  );
}

/** Moving road runway with glowing lane markings perfectly aligned with the bike heading */
function RoadRunway({
  speed = 1,
  color = "#C6F135",
  isRiding = true,
  heading = RIDE_HEADING,
  atmosphere = "night",
  isRain = false,
}: {
  speed?: number;
  color?: string;
  isRiding?: boolean;
  heading?: number;
  atmosphere?: AtmosphereMode;
  isRain?: boolean;
}) {
  const dashesGroup = useRef<THREE.Group>(null);
  const reflectorsGroup = useRef<THREE.Group>(null);
  const roadLength = 60;
  const numDashes = 18;
  const atmo = ATMOSPHERES[atmosphere];
  const guardrailColor = atmo.roadGuardrail(color);

  // Track dash positions along the bike's travel axis (local X axis)
  const dashPositions = useMemo(() => {
    return Array.from({ length: numDashes }, (_, i) => ({
      id: i,
      x: -roadLength / 2 + (i * roadLength) / numDashes,
    }));
  }, [numDashes, roadLength]);

  useFrame((_, delta) => {
    if (!isRiding) return;
    const moveDist = delta * 18 * speed;

    if (dashesGroup.current) {
      dashesGroup.current.children.forEach((child) => {
        child.position.x += moveDist;
        if (child.position.x > roadLength / 2) {
          child.position.x -= roadLength;
        }
      });
    }

    if (reflectorsGroup.current) {
      reflectorsGroup.current.children.forEach((child) => {
        child.position.x += moveDist;
        if (child.position.x > roadLength / 2) {
          child.position.x -= roadLength;
        }
      });
    }
  });

  return (
    <group position={[0, -0.07, 0]} rotation={[0, heading, 0]}>
      {/* Asphalt highway tarmac (dynamically wet/reflective when raining) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[100, 30]} />
        <meshStandardMaterial
          color={atmo.roadAsphalt}
          roughness={isRain ? 0.38 : 0.92}
          metalness={isRain ? 0.28 : 0.08}
        />
      </mesh>

      {/* Roadside outer luminous guard rails (along travel X axis) */}
      <mesh position={[0, 0.002, -2.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[100, 0.08]} />
        <meshBasicMaterial color={guardrailColor} transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, 0.002, 2.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[100, 0.08]} />
        <meshBasicMaterial color={guardrailColor} transparent opacity={0.5} />
      </mesh>

      {/* Solid white shoulder guide lines */}
      <mesh position={[0, 0.0025, -1.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[100, 0.05]} />
        <meshBasicMaterial color={atmo.roadDashes} transparent opacity={0.65} />
      </mesh>
      <mesh position={[0, 0.0025, 1.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[100, 0.05]} />
        <meshBasicMaterial color={atmo.roadDashes} transparent opacity={0.65} />
      </mesh>

      {/* Moving white lane dashes running parallel to the bike in the lane */}
      {isRiding && (
        <group ref={dashesGroup}>
          {dashPositions.map((item) => (
            <mesh
              key={item.id}
              position={[item.x, 0.003, -0.85]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[1.8, 0.12]} />
              <meshBasicMaterial color={atmo.roadDashes} transparent opacity={0.95} />
            </mesh>
          ))}
        </group>
      )}

      {/* Streaming highway cat's eyes / pavement reflectors along the shoulder */}
      {isRiding && (
        <group ref={reflectorsGroup}>
          {dashPositions.map((item) => (
            <group key={`refl-${item.id}`}>
              <mesh position={[item.x, 0.004, -1.8]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.18, 0.06]} />
                <meshBasicMaterial color={atmo.roadReflector} transparent opacity={0.9} />
              </mesh>
              <mesh position={[item.x, 0.004, 1.8]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.18, 0.06]} />
                <meshBasicMaterial color={atmo.roadReflector} transparent opacity={0.9} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Headlight forward road projection (bright asphalt illumination in front of front wheel) */}
      <mesh position={[-3.2, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.5, 1.8]} />
        <meshBasicMaterial color={atmo.roadHeadlight} transparent opacity={0.18} />
      </mesh>

      {/* Ground ambient underglow directly beneath the bike */}
      <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5, 2.5]} />
        <meshBasicMaterial color={guardrailColor} transparent opacity={0.16} />
      </mesh>
    </group>
  );
}

/** Showroom circular turntable platform */
function ShowroomTurntable({
  color,
  atmosphere = "night",
}: {
  color: string;
  atmosphere?: AtmosphereMode;
}) {
  const atmo = ATMOSPHERES[atmosphere];
  const haloColor = atmo.turntableHalo(color);

  return (
    <group position={[0, -0.07, 0]}>
      {/* Heavy base podium */}
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[2.8, 2.9, 0.12, 64]} />
        <meshStandardMaterial color="#1b1c20" roughness={0.3} metalness={0.7} />
      </mesh>
      {/* Glossy top turntable surface */}
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.76, 64]} />
        <meshStandardMaterial color="#0f1012" roughness={0.2} metalness={0.85} />
      </mesh>
      {/* Outer neon halo ring */}
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.6, 2.7, 64]} />
        <meshBasicMaterial color={haloColor} transparent opacity={0.9} />
      </mesh>
      {/* Inner glowing ring */}
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.4, 1.5, 64]} />
        <meshBasicMaterial color={haloColor} transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

export type CameraPreset = "chase" | "cockpit" | "exhaust";

/** Interactive Camera Rig with cinematic angle presets and smooth flying transitions */
function InteractiveCameraRig({
  isRiding,
  mousePos,
  preset = "chase",
}: {
  isRiding: boolean;
  mousePos: { x: number; y: number };
  preset?: CameraPreset;
}) {
  const { camera, size } = useThree();
  const currentLookAt = useRef(new THREE.Vector3(0.1, 0.65, 0));

  // Base vectors in local space for each preset, transformed by RIDE_HEADING
  const presetConfigs = useMemo(() => {
    return {
      chase: {
        calcPos: (aspect: number, m: { x: number; y: number }) => {
          const baseDist = aspect < 1 ? 4.2 : aspect < 1.4 ? 3.3 : 2.7;
          return new THREE.Vector3(2.0 + m.x * 0.35, 1.1 - m.y * 0.18, baseDist);
        },
        calcTarget: (m: { x: number; y: number }) =>
          new THREE.Vector3(0.1 + m.x * 0.05, 0.65, 0),
        fov: 38,
      },
      cockpit: {
        calcPos: (_aspect: number, m: { x: number; y: number }) => {
          // Rider eyes: right over clip-on handlebars looking forward through windshield
          const local = new THREE.Vector3(-0.15, 1.05 - m.y * 0.04, m.x * 0.04);
          return local.applyAxisAngle(new THREE.Vector3(0, 1, 0), RIDE_HEADING);
        },
        calcTarget: (m: { x: number; y: number }) => {
          // Gaze down the highway vanishing point with subtle handlebar steering tilt
          const local = new THREE.Vector3(-6.0, 0.85 - m.y * 0.18, m.x * 0.65);
          return local.applyAxisAngle(new THREE.Vector3(0, 1, 0), RIDE_HEADING);
        },
        fov: 46, // slightly wider perspective for immersive onboard sensation
      },
      exhaust: {
        calcPos: (_aspect: number, m: { x: number; y: number }) => {
          // Low perspective near rear swingarm and exhaust canister
          const local = new THREE.Vector3(0.92, 0.30 - m.y * 0.06, 0.68 + m.x * 0.06);
          return local.applyAxisAngle(new THREE.Vector3(0, 1, 0), RIDE_HEADING);
        },
        calcTarget: (_m: { x: number; y: number }) => {
          // Looking forward past spinning rear wheel and exhaust along the road
          const local = new THREE.Vector3(-2.4, 0.40, 0.05);
          return local.applyAxisAngle(new THREE.Vector3(0, 1, 0), RIDE_HEADING);
        },
        fov: 40,
      },
    };
  }, []);

  useFrame((_, delta) => {
    if (!isRiding) return;
    const aspect = size.width / size.height;
    const cfg = presetConfigs[preset] || presetConfigs.chase;

    const targetPos = cfg.calcPos(aspect, mousePos);
    const targetLook = cfg.calcTarget(mousePos);

    // Smooth camera position flight
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPos.x, 4.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPos.y, 4.5, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPos.z, 4.5, delta);

    // Smooth lookAt target tracking
    currentLookAt.current.x = THREE.MathUtils.damp(currentLookAt.current.x, targetLook.x, 5.0, delta);
    currentLookAt.current.y = THREE.MathUtils.damp(currentLookAt.current.y, targetLook.y, 5.0, delta);
    currentLookAt.current.z = THREE.MathUtils.damp(currentLookAt.current.z, targetLook.z, 5.0, delta);

    // Dynamic FOV interpolation
    if ("fov" in camera && typeof camera.fov === "number") {
      camera.fov = THREE.MathUtils.damp(camera.fov, cfg.fov, 3.5, delta);
      camera.updateProjectionMatrix();
    }

    camera.lookAt(currentLookAt.current);
  });

  return null;
}

function ModelSpinner({ color = "#C6F135" }: { color?: string }) {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ringRef.current) ringRef.current.rotation.z += delta * 3;
  });
  return (
    <group position={[0, 0.65, 0]}>
      <mesh ref={ringRef}>
        <torusGeometry args={[0.35, 0.02, 16, 48]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

export default function Hero3DExperience() {
  const [color, setColor] = useState<string>("#C6F135");
  const [mode, setMode] = useState<"ride" | "showroom">("ride");
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("chase");
  const [weather, setWeather] = useState<RanchiWeatherData>(() => getRanchiWeatherSnapshot());
  const [isAutoSync, setIsAutoSync] = useState(true);
  const [atmosphere, setAtmosphere] = useState<AtmosphereMode>(() => getRanchiWeatherSnapshot().suggestedAtmosphere);
  const [simulatedHour, setSimulatedHour] = useState<number | null>(null);
  const [isWeatherModalOpen, setIsWeatherModalOpen] = useState(false);
  const [isAccelerating, setIsAccelerating] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [speedVal, setSpeedVal] = useState(62);
  const [rpmVal, setRpmVal] = useState(5400);
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);

  // Dynamic Superbike Web Audio Engine Ref
  const audioRef = useRef<SuperbikeAudioEngine | null>(null);
  const [isSoundActive, setIsSoundActive] = useState(false);

  const handleSelectHour = (h: number) => {
    setSimulatedHour(h);
    const pt = weather.dayForecast.hourly.find((x) => x.hour === h);
    if (pt) {
      setAtmosphere(pt.suggestedAtmosphere);
      setIsAutoSync(h === weather.ranchiHour);
      audioRef.current?.playClick(pt.period === "sunset" ? 850 : pt.period === "day" ? 1050 : 700);
    }
  };

  // Synchronize with live Ranchi weather telemetry & solar cycle
  useEffect(() => {
    let isMounted = true;
    fetch("/api/weather")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: RanchiWeatherData | null) => {
        if (data && isMounted) {
          setWeather(data);
          if (isAutoSync) {
            setAtmosphere(data.suggestedAtmosphere);
          }
        }
      })
      .catch(() => {});

    // Periodic time tick every 30s to keep Ranchi clock & solar position synced
    const timer = setInterval(() => {
      const snap = getRanchiWeatherSnapshot();
      setWeather((prev) => ({
        ...prev,
        ranchiTime: snap.ranchiTime,
        ranchiHour: snap.ranchiHour,
        ranchiMinute: snap.ranchiMinute,
        timeOfDay: snap.timeOfDay,
        suggestedAtmosphere: snap.suggestedAtmosphere,
      }));
      if (isAutoSync) {
        setAtmosphere(snap.suggestedAtmosphere);
      }
    }, 30000);

    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, [isAutoSync]);

  // Initialize and auto-cleanup audio engine
  useEffect(() => {
    audioRef.current = new SuperbikeAudioEngine();
    return () => {
      if (audioRef.current) {
        audioRef.current.mute();
        audioRef.current.destroy();
        audioRef.current = null;
      }
    };
  }, []);

  // Auto-mute audio immediately whenever user switches tabs, minimizes window, or navigates away
  useEffect(() => {
    const handleSilence = () => {
      if (document.hidden) {
        if (audioRef.current) {
          audioRef.current.mute();
        }
        setIsSoundActive(false);
        setIsAccelerating(false);
      }
    };

    const handleWindowBlur = () => {
      if (audioRef.current) {
        audioRef.current.mute();
      }
      setIsSoundActive(false);
      setIsAccelerating(false);
    };

    document.addEventListener("visibilitychange", handleSilence);
    window.addEventListener("pagehide", handleSilence);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleSilence);
      window.removeEventListener("pagehide", handleSilence);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, []);

  // Sync RPM and speed with audio engine
  useEffect(() => {
    if (audioRef.current && isSoundActive) {
      audioRef.current.updateTelemetry(rpmVal, speedVal);
    }
  }, [rpmVal, speedVal, isSoundActive]);

  // Sync throttle state with audio engine
  useEffect(() => {
    if (audioRef.current && isSoundActive) {
      audioRef.current.setThrottle(isAccelerating);
    }
  }, [isAccelerating, isSoundActive]);

  // Adjust audio when switching mode
  useEffect(() => {
    if (!audioRef.current) return;
    if (mode === "showroom") {
      audioRef.current.updateTelemetry(1100, 0);
      audioRef.current.setThrottle(false);
    } else {
      audioRef.current.updateTelemetry(rpmVal, speedVal);
    }
  }, [mode, rpmVal, speedVal]);

  const handleToggleSound = () => {
    if (!audioRef.current) return;
    if (isSoundActive) {
      audioRef.current.mute();
      setIsSoundActive(false);
    } else {
      audioRef.current.unmute();
      setIsSoundActive(true);
      audioRef.current.updateTelemetry(rpmVal, speedVal);
    }
  };

  const handleThrottleStart = () => {
    // Only rev audio if user has explicitly enabled sound
    if (audioRef.current && isSoundActive) {
      audioRef.current.updateTelemetry(rpmVal, speedVal);
    }
    setIsAccelerating(true);
  };

  const handleThrottleEnd = () => {
    setIsAccelerating(false);
  };

  // Keyboard spacebar to rev
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && mode === "ride" && !e.repeat) {
        const activeTag = document.activeElement?.tagName?.toLowerCase();
        if (activeTag !== "input" && activeTag !== "textarea") {
          e.preventDefault();
          handleThrottleStart();
        }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space" && mode === "ride") {
        handleThrottleEnd();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [mode, isSoundActive, rpmVal, speedVal]);

  // Check WebGL support
  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebglSupported(Boolean(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setWebglSupported(false);
    }
  }, []);

  // Live telemetry numbers
  useEffect(() => {
    const timer = setInterval(() => {
      if (mode === "ride") {
        if (isAccelerating) {
          setSpeedVal((prev) => Math.min(124, prev + Math.floor(Math.random() * 5 + 3)));
          setRpmVal((prev) => Math.min(10800, prev + Math.floor(Math.random() * 200 + 150)));
        } else {
          setSpeedVal((prev) => {
            const target = 62;
            const diff = target - prev;
            return prev + Math.sign(diff) * Math.min(Math.abs(diff), 4) + (Math.random() > 0.5 ? 1 : -1);
          });
          setRpmVal((prev) => {
            const target = 5400;
            const diff = target - prev;
            return prev + Math.sign(diff) * Math.min(Math.abs(diff), 120) + Math.floor((Math.random() - 0.5) * 60);
          });
        }
      } else {
        setSpeedVal(0);
        setRpmVal(1100);
      }
    }, 120);

    return () => clearInterval(timer);
  }, [mode, isAccelerating]);

  // Track mouse coordinates over the container
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setMousePos({ x, y });
  };

  if (webglSupported === false) {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0C0C0D] p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-studio-bike.webp"
          alt="Ranchi Rides Studio Bike"
          className="h-auto w-full rounded-2xl"
        />
        <div className="mt-3 flex items-center justify-between text-xs text-neutral-400">
          <span>Ranchi Rides Performance Fleet</span>
          <span>Studio 3D Render</span>
        </div>
      </div>
    );
  }

  const speedMultiplier = isAccelerating ? 2.3 : 1.0;

  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0C0C0D] shadow-2xl shadow-black/80"
      onMouseMove={handleMouseMove}
    >
      {/* 3D Canvas Viewport */}
      <div
        className="relative h-[340px] w-full sm:h-[440px] lg:h-[520px]"
        style={{ touchAction: "pan-y" }}
      >
        <Canvas
          dpr={[1, 2]}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
          }}
          camera={{ position: [2.4, 1.3, 3.8], fov: 38 }}
        >
          <color attach="background" args={[ATMOSPHERES[atmosphere].bgColor]} />
          <fog
            attach="fog"
            args={[
              ATMOSPHERES[atmosphere].fogColor,
              ATMOSPHERES[atmosphere].fogNear,
              ATMOSPHERES[atmosphere].fogFar,
            ]}
          />

          {/* Dynamic multi-source atmosphere lighting rig */}
          <AtmosphereLighting atmosphere={atmosphere} accentColor={color} />

          <Suspense fallback={<ModelSpinner color={color} />}>
            {mode === "ride" ? (
              <>
                <InteractiveCameraRig
                  isRiding={true}
                  mousePos={mousePos}
                  preset={cameraPreset}
                />

                {/* Moving highway runway aligned with bike travel heading */}
                <RoadRunway
                  speed={speedMultiplier}
                  color={color}
                  isRiding={true}
                  heading={RIDE_HEADING}
                  atmosphere={atmosphere}
                  isRain={weather.isRain}
                />

                {/* Atmospheric speed particles flowing along the highway */}
                <group rotation={[0, RIDE_HEADING, 0]}>
                  <Sparkles
                    count={ATMOSPHERES[atmosphere].sparklesCount}
                    scale={[14, 2.5, 3.5]}
                    size={2.5}
                    speed={speedMultiplier * 2.2}
                    color={
                      atmosphere === "night"
                        ? color
                        : ATMOSPHERES[atmosphere].sparklesColor
                    }
                    opacity={atmosphere === "studio" ? 0.35 : 0.75}
                    position={[0, 0.6, 0]}
                  />
                </group>
              </>
            ) : (
              <>
                <ShowroomTurntable color={color} atmosphere={atmosphere} />
                <OrbitControls
                  enableZoom={false}
                  enablePan={false}
                  target={[0, 0.65, 0]}
                  autoRotate={true}
                  autoRotateSpeed={1.2}
                  minPolarAngle={Math.PI / 3.5}
                  maxPolarAngle={Math.PI / 2.05}
                />
              </>
            )}

            {/* Photorealistic Superbike: permanently mounted so it NEVER unmounts or vanishes across mode toggles */}
            <Bike3D
              tankColor={color}
              mode={mode}
              spin={mode === "ride"}
              speed={mode === "ride" ? speedMultiplier : 0}
              engineVibe={true}
              headlightOn={true}
              throttleActive={mode === "ride" && isAccelerating}
              leanAngle={mode === "ride" ? mousePos.x * -0.06 : 0}
              headingAngle={mode === "ride" ? RIDE_HEADING : Math.PI / 2 - 0.25}
            />

            <ContactShadows
              position={[0, -0.06, 0]}
              opacity={0.7}
              scale={6.5}
              blur={2.0}
              far={2.5}
            />
          </Suspense>
        </Canvas>

        {/* Top Floating HUD: Live Telemetry, Ranchi Weather & Atmosphere Mode */}
        <div className="pointer-events-none absolute left-0 right-0 top-0 flex flex-wrap items-center justify-between gap-2.5 p-3.5 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Badge */}
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C6F135] opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C6F135]"></span>
              </span>
              <span className="text-[10px] font-bold tracking-wider text-white uppercase sm:text-[11px]">
                {mode === "ride" ? "Ride Engine Active" : "360° Studio Inspect"}
              </span>
            </div>

            {/* Live Ranchi Weather & Time Indicator (Click to open full-day forecast) */}
            <button
              type="button"
              onClick={() => {
                setIsWeatherModalOpen(true);
                audioRef.current?.playClick(900);
              }}
              className="pointer-events-auto group flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-3 py-1.5 text-[11px] text-neutral-300 backdrop-blur-md shadow-sm transition hover:border-[#C6F135]/60 hover:bg-black/90 active:scale-95"
              title="Click to view complete 24-hour rider forecast & timeline"
            >
              <span className="text-[#C6F135]">📍</span>
              <span className="font-semibold text-white">Ranchi</span>
              <span className="font-mono text-neutral-500">·</span>
              <span className="font-semibold text-[#C6F135]">{weather.tempC}°C</span>
              <span className="hidden xs:inline font-mono text-neutral-500">·</span>
              <span className="hidden xs:inline text-neutral-300">{weather.condition}</span>
              <span className="hidden md:inline font-mono text-neutral-500">·</span>
              <span className="hidden md:inline font-mono text-neutral-300">{weather.ranchiTime}</span>
              <span className="ml-0.5 rounded-full bg-[#C6F135]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#C6F135] uppercase tracking-wider transition group-hover:bg-[#C6F135] group-hover:text-black">
                24H Forecast ↗
              </span>
            </button>

            {/* Active Simulation Reset Pill */}
            {simulatedHour !== null && (
              <button
                type="button"
                onClick={() => {
                  setIsAutoSync(true);
                  setSimulatedHour(null);
                  setAtmosphere(weather.suggestedAtmosphere);
                  audioRef.current?.playClick(1200);
                }}
                className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-[#C6F135]/60 bg-[#C6F135]/20 px-2.5 py-1 text-[10px] font-bold text-[#C6F135] backdrop-blur-md transition hover:bg-[#C6F135] hover:text-black active:scale-95"
                title="Click to reset to real-time live Ranchi atmosphere"
              >
                <span>Simulating {weather.dayForecast.hourly.find((x) => x.hour === simulatedHour)?.timeLabel}</span>
                <span className="rounded bg-black/40 px-1 py-0.2">Reset Live ✕</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Audio Toggle Pill */}
            <button
              type="button"
              onClick={handleToggleSound}
              className={`pointer-events-auto flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition ${
                isSoundActive
                  ? "border-[#C6F135]/60 bg-[#C6F135]/15 text-[#C6F135] shadow-sm shadow-[#C6F135]/25"
                  : "border-white/15 bg-black/60 text-neutral-400 hover:border-white/30 hover:text-white"
              }`}
              title={isSoundActive ? "Mute engine sound" : "Enable realistic engine sound"}
              aria-label="Toggle engine sound"
            >
              {isSoundActive ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#C6F135]" />
                  <span className="hidden sm:inline">Engine Audio</span>
                  <span className="flex items-end gap-0.5 h-3 ml-0.5">
                    <span className="w-0.5 bg-[#C6F135] rounded-full animate-bounce h-2" style={{ animationDuration: "0.45s" }} />
                    <span className="w-0.5 bg-[#C6F135] rounded-full animate-bounce h-3" style={{ animationDuration: "0.65s" }} />
                    <span className="w-0.5 bg-[#C6F135] rounded-full animate-bounce h-1.5" style={{ animationDuration: "0.35s" }} />
                  </span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sound Off</span>
                </>
              )}
            </button>

            {/* Atmosphere Lighting Selector with Live Sync */}
            <div
              className="pointer-events-auto hidden sm:flex items-center rounded-full border border-white/20 bg-black/70 p-1 backdrop-blur-md"
              role="group"
              aria-label="Atmosphere lighting selector"
            >
              <button
                type="button"
                onClick={() => {
                  setIsAutoSync(true);
                  setAtmosphere(weather.suggestedAtmosphere);
                  audioRef.current?.playClick(1200);
                }}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  isAutoSync
                    ? "bg-[#C6F135] text-black shadow-sm ring-1 ring-[#C6F135]/50"
                    : "text-neutral-400 hover:text-white"
                }`}
                title={`Lock to Live Ranchi Weather & Time (${weather.ranchiTime} · ${ATMOSPHERES[weather.suggestedAtmosphere].name})`}
              >
                <Zap className="h-3 w-3" />
                <span>Live Sync</span>
                {isAutoSync && (
                  <span className="hidden lg:inline text-[9px] uppercase font-bold tracking-wider px-1 py-0.2 bg-black/20 rounded">
                    {weather.timeOfDay}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsAutoSync(false);
                  setAtmosphere("night");
                  audioRef.current?.playClick(700);
                }}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  !isAutoSync && atmosphere === "night"
                    ? "bg-[#C6F135] text-black shadow-sm"
                    : "text-neutral-400 hover:text-white"
                }`}
                title="Cyber Night Atmosphere"
              >
                <Moon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Night</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsAutoSync(false);
                  setAtmosphere("sunset");
                  audioRef.current?.playClick(850);
                }}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  !isAutoSync && atmosphere === "sunset"
                    ? "bg-[#F97316] text-white shadow-sm"
                    : "text-neutral-400 hover:text-white"
                }`}
                title="Golden Sunset Atmosphere"
              >
                <SunMedium className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sunset</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsAutoSync(false);
                  setAtmosphere("studio");
                  audioRef.current?.playClick(1000);
                }}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  !isAutoSync && atmosphere === "studio"
                    ? "bg-white text-black shadow-sm"
                    : "text-neutral-400 hover:text-white"
                }`}
                title="High-Key Studio Lighting"
              >
                <Box className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Studio</span>
              </button>
            </div>

            {/* Mode Selector */}
            <div className="pointer-events-auto flex items-center rounded-full border border-white/20 bg-black/70 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  setMode("ride");
                  audioRef.current?.playClick(750);
                }}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  mode === "ride"
                    ? "bg-[#C6F135] text-black shadow-md shadow-[#C6F135]/30"
                    : "text-neutral-300 hover:text-white"
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                Ride Mode
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("showroom");
                  audioRef.current?.playClick(550);
                }}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  mode === "showroom"
                    ? "bg-[#C6F135] text-black shadow-md shadow-[#C6F135]/30"
                    : "text-neutral-300 hover:text-white"
                }`}
              >
                <RotateCw className="h-3.5 w-3.5" />
                360° Studio
              </button>
            </div>

            {/* Camera Angle Selector (Active in Ride Mode, desktop/tablet only) */}
            {mode === "ride" && (
              <div
                className="pointer-events-auto hidden sm:flex items-center rounded-full border border-white/20 bg-black/70 p-1 backdrop-blur-md"
                role="group"
                aria-label="Camera angle selector"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCameraPreset("chase");
                    audioRef.current?.playClick(800);
                  }}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                    cameraPreset === "chase"
                      ? "bg-[#C6F135] text-black shadow-sm"
                      : "text-neutral-400 hover:text-white"
                  }`}
                  title="3/4 Hero Chase Tracking View"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Chase</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCameraPreset("cockpit");
                    audioRef.current?.playClick(950);
                  }}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                    cameraPreset === "cockpit"
                      ? "bg-[#C6F135] text-black shadow-sm"
                      : "text-neutral-400 hover:text-white"
                  }`}
                  title="First-Person Handlebar Cockpit View"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Cockpit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCameraPreset("exhaust");
                    audioRef.current?.playClick(1100);
                  }}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                    cameraPreset === "exhaust"
                      ? "bg-[#C6F135] text-black shadow-sm"
                      : "text-neutral-400 hover:text-white"
                  }`}
                  title="Low Exhaust & Rim Action View"
                >
                  <Flame className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Low Cam</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Floating Telemetry Dashboard */}
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 sm:bottom-5 sm:left-5 sm:right-5">
          {/* Digital Speedometer & Tachometer */}
          <div className="rounded-2xl border border-white/15 bg-black/70 p-2.5 sm:p-3.5 backdrop-blur-md">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                {speedVal}
              </span>
              <span className="text-[10px] sm:text-xs font-semibold text-[#C6F135]">KM/H</span>
            </div>
            <div className="mt-0.5 sm:mt-1 flex items-center gap-2 sm:gap-3 text-[9px] sm:text-[10px] text-neutral-400">
              <span className="font-mono font-bold text-white">
                {mode === "ride" ? (isAccelerating ? "GEAR 5" : "GEAR 4") : "N"}
              </span>
              <span>·</span>
              <span className="font-mono">{rpmVal.toLocaleString()} RPM</span>
            </div>
          </div>

          {/* Interactive Boost / Rev Button (Only in Ride Mode) */}
          {mode === "ride" ? (
            <div className="pointer-events-auto">
              <button
                type="button"
                onMouseDown={handleThrottleStart}
                onMouseUp={handleThrottleEnd}
                onMouseLeave={handleThrottleEnd}
                onTouchStart={handleThrottleStart}
                onTouchEnd={handleThrottleEnd}
                className={`group flex items-center gap-1.5 sm:gap-2 rounded-2xl border px-3 py-2 sm:px-4 sm:py-3 text-[11px] sm:text-xs font-bold uppercase tracking-wider transition active:scale-95 ${
                  isAccelerating
                    ? "border-[#C6F135] bg-[#C6F135] text-black shadow-lg shadow-[#C6F135]/40"
                    : "border-white/20 bg-black/70 text-white hover:border-[#C6F135]/60 hover:bg-black/90 backdrop-blur-md"
                }`}
              >
                <Zap
                  className={`h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform group-hover:scale-110 ${
                    isAccelerating ? "fill-black text-black" : "text-[#C6F135]"
                  }`}
                />
                <span>{isAccelerating ? "Boosted!" : "Hold To Rev"}</span>
                <span className="hidden sm:inline text-[10px] opacity-70 font-mono">(Space)</span>
              </button>
            </div>
          ) : (
            <div className="rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-[11px] text-neutral-400 backdrop-blur-md">
              <span className="inline-flex items-center gap-1.5">
                <MousePointerClick className="h-3.5 w-3.5 text-[#C6F135]" />
                Drag to spin 360°
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Control Strip: Real-time Paint Configurator */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#121316] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-medium text-neutral-300">
          <SparklesIcon className="h-4 w-4 text-[#C6F135]" />
          <span>Interactive Customizer</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] text-neutral-400">Paint Finish:</span>
          <div className="flex items-center gap-2" role="group" aria-label="Tank color selection">
            {HERO_COLOURS.map((c) => (
              <button
                key={c.value}
                type="button"
                aria-label={`Select ${c.name} paint`}
                aria-pressed={color === c.value}
                onClick={() => {
                  setColor(c.value);
                  audioRef.current?.playClick(1150);
                }}
                className={`h-6 w-6 rounded-full border transition hover:scale-110 ${
                  color === c.value
                    ? "scale-115 border-white ring-2 ring-[#C6F135]"
                    : "border-white/25 opacity-80"
                }`}
                style={{ backgroundColor: c.value }}
              />
            ))}
            <span className="ml-1 text-xs font-semibold text-white">
              {HERO_COLOURS.find((c) => c.value === color)?.name}
            </span>
          </div>
        </div>
      </div>

      {/* 24-Hour Rider Weather Modal */}
      <RiderWeatherModal
        isOpen={isWeatherModalOpen}
        onClose={() => setIsWeatherModalOpen(false)}
        weather={weather}
        selectedHour={simulatedHour}
        onSelectHour={handleSelectHour}
      />
    </div>
  );
}
