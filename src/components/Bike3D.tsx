"use client";
import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

export interface Bike3DProps {
  tankColor?: string;
  autoRotate?: boolean;
  spin?: boolean;
  speed?: number;
  engineVibe?: boolean;
  headlightOn?: boolean;
  leanAngle?: number;
  throttleActive?: boolean;
  headingAngle?: number;
  mode?: "ride" | "showroom";
}

// Preload the photorealistic model
useGLTF.preload("/models/superbike.glb");

export default function Bike3D({
  tankColor = "#C6F135",
  spin = true,
  speed = 1,
  engineVibe = true,
  headlightOn = true,
  leanAngle = 0,
  throttleActive = false,
  headingAngle = Math.PI / 2 - 0.25,
  mode = "ride",
}: Bike3DProps) {
  const chassisRef = useRef<THREE.Group>(null);

  // Load the photorealistic BMW superbike model directly
  const { scene } = useGLTF("/models/superbike.glb");

  // Dynamically update the body paint to match the selected color
  useEffect(() => {
    if (!scene) return;
    const targetColor = new THREE.Color(tankColor);

    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          for (const mat of mats) {
            if (/carpaint/i.test(mat.name) || /rim_second/i.test(mat.name)) {
              mat.color.copy(targetColor);
              mat.roughness = 0.18;
              mat.metalness = 0.88;
              if ("clearcoat" in mat) {
                (mat as THREE.MeshPhysicalMaterial).clearcoat = 1.0;
                (mat as THREE.MeshPhysicalMaterial).clearcoatRoughness = 0.08;
              }
            }
          }
        }
      }
    });
  }, [scene, tankColor]);

  // Dynamic wheel rotation pivots
  const wheelsRef = useRef<{
    frontSubPivot: THREE.Group | null;
    rearSubPivot: THREE.Group | null;
  }>({ frontSubPivot: null, rearSubPivot: null });

  // Set up front and rear wheel pivot assemblies for authentic wheel rotation (Idempotent)
  useEffect(() => {
    if (!scene) return;

    // If wheel rigs are already mounted on this scene, reuse existing pivots
    const existingFront = scene.getObjectByName("FrontWheelSubPivot") as THREE.Group | null;
    const existingRear = scene.getObjectByName("RearWheelSubPivot") as THREE.Group | null;
    if (existingFront && existingRear) {
      wheelsRef.current = { frontSubPivot: existingFront, rearSubPivot: existingRear };
      return;
    }
    if (wheelsRef.current.frontSubPivot) return;

    // Wheel mesh child names in superbike.glb
    const frontChildNames = [
      "tire_front_tire",
      "rim_front_rim",
      "brake_disk_front",
      "decal_rim_front",
      "disk_abs_front",
    ];
    const rearChildNames = [
      "tire_rear_tire",
      "rim_rear_rim",
      "brake_disk_rear",
      "decal_rim_rear",
      "disk_abs_rear",
      "bolt_rear_wheel",
    ];

    let rootNode: THREE.Object3D | null = null;
    const frontChildren: THREE.Object3D[] = [];
    const rearChildren: THREE.Object3D[] = [];

    scene.traverse((child) => {
      if (child.name === "RootNode") {
        rootNode = child;
      }
      const lower = child.name.toLowerCase();
      if (frontChildNames.some((n) => lower.includes(n))) {
        frontChildren.push(child);
      }
      if (rearChildNames.some((n) => lower.includes(n))) {
        rearChildren.push(child);
      }
    });

    if (rootNode && frontChildren.length > 0 && rearChildren.length > 0) {
      // Common parent FBX node transform for wheel assemblies
      const nodePos = new THREE.Vector3(-0.72715, 0.03607, -0.05654);
      const nodeQuat = new THREE.Quaternion(
        0.7059236,
        0.0001627,
        0.7082819,
        0.0029263
      );
      const nodeScale = new THREE.Vector3(0.1, 0.1, 0.1);

      // Geometric centers of the wheels in node coordinates
      const fCenter = new THREE.Vector3(0, -29.988, -72.952);
      const rCenter = new THREE.Vector3(0, -32.088, 70.948);

      // 1. Front Wheel Assembly
      const frontGroup = new THREE.Group();
      frontGroup.name = "FrontWheelRig";
      frontGroup.position.copy(nodePos);
      frontGroup.quaternion.copy(nodeQuat);
      frontGroup.scale.copy(nodeScale);

      const frontSubPivot = new THREE.Group();
      frontSubPivot.name = "FrontWheelSubPivot";
      frontSubPivot.position.copy(fCenter);
      frontGroup.add(frontSubPivot);

      frontChildren.forEach((meshNode) => {
        meshNode.position.set(-fCenter.x, -fCenter.y, -fCenter.z);
        frontSubPivot.add(meshNode);
      });

      (rootNode as THREE.Object3D).add(frontGroup);

      // 2. Rear Wheel Assembly
      const rearGroup = new THREE.Group();
      rearGroup.name = "RearWheelRig";
      rearGroup.position.copy(nodePos);
      rearGroup.quaternion.copy(nodeQuat);
      rearGroup.scale.copy(nodeScale);

      const rearSubPivot = new THREE.Group();
      rearSubPivot.name = "RearWheelSubPivot";
      rearSubPivot.position.copy(rCenter);
      rearGroup.add(rearSubPivot);

      rearChildren.forEach((meshNode) => {
        meshNode.position.set(-rCenter.x, -rCenter.y, -rCenter.z);
        rearSubPivot.add(meshNode);
      });

      (rootNode as THREE.Object3D).add(rearGroup);

      wheelsRef.current = { frontSubPivot, rearSubPivot };
    }
  }, [scene]);

  // Chassis physics: engine rumble vibration, road suspension, wheel rotation & lean in LOCAL BIKE FRAME
  useFrame(({ clock }, delta) => {
    if (!chassisRef.current) return;
    const t = clock.getElapsedTime();

    // Wheel rotation in ride mode (rolling forward around local axle X)
    if (
      spin &&
      speed > 0 &&
      wheelsRef.current.frontSubPivot &&
      wheelsRef.current.rearSubPivot
    ) {
      const wheelDelta = delta * speed * 22;
      wheelsRef.current.frontSubPivot.rotation.x -= wheelDelta;
      wheelsRef.current.rearSubPivot.rotation.x -= wheelDelta;
    }

    if (engineVibe) {
      // High-frequency engine rumble micro-jitter (local vertical axis)
      const engineRumble =
        Math.sin(t * (throttleActive ? 75 : 45)) *
        (throttleActive ? 0.0024 : 0.0012);

      // Low-frequency road suspension breathing
      const suspension = spin
        ? Math.sin(t * (speed * 4)) * (throttleActive ? 0.014 : 0.007)
        : Math.sin(t * 1.5) * 0.003;

      // Throttle acceleration squat
      const squat = throttleActive ? -0.016 : 0;
      chassisRef.current.position.y = engineRumble + suspension + squat;

      // Front pitch (in local coordinates: tilts front wheel up/down along travel direction)
      const pitch = throttleActive
        ? 0.024
        : spin
        ? Math.sin(t * (speed * 2.8)) * 0.005
        : 0;
      chassisRef.current.rotation.z = pitch;

      // Dynamic banking lean: banks around travel axis (local X) - keeps bike locked parallel to road!
      const rollSway = spin ? Math.sin(t * 1.6) * 0.015 : 0;
      chassisRef.current.rotation.x = -(leanAngle + rollSway);
      chassisRef.current.rotation.y = 0; // Strictly zero yaw deviation relative to road heading
    }
  });

  return (
    <group position={[0, -0.05, 0]}>
      {/* 
        Photorealistic Superbike:
        - Aligned with the highway runway: facing along headingAngle.
        - Perfectly parallel to the road markings and travel direction.
        - Dynamic chassis group: isolates all lean, pitch, suspension, and rumble to local bike coordinates.
      */}
      <group rotation={[0, headingAngle, 0]}>
        <group ref={chassisRef}>
          <group scale={9.5} position={[0, 0, 0]}>
            <primitive object={scene} />
          </group>

          {/* Headlight illumination forward light beam (at bike nose pointing forward along travel direction) */}
          {headlightOn && (
            <pointLight
              position={[-1.2, 0.85, 0]}
              intensity={throttleActive ? 7.5 : 5.0}
              distance={12}
              color="#e8f7ff"
            />
          )}
        </group>
      </group>

      {/* Ground ambient underglow matching the selected paint */}
      <pointLight
        position={[0, 0.35, 0]}
        intensity={1.8}
        distance={4.0}
        color={tankColor}
      />
    </group>
  );
}
