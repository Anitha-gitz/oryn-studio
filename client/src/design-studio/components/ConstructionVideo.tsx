import { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { getMaterialById } from "../data/materialLibrary";
import { getProceduralTexture } from "../utils/textures";

interface ConstructionVideoProps {
  src?: string;
  durationSec?: number;
  className?: string;
  onProgress?: (progress: number, phaseLabel: string) => void;
  onComplete?: () => void;
  loop?: boolean;
}

const PHASES = [
  { at: 0.0, label: "Laying Foundation & Floor" },
  { at: 0.16, label: "Building Architectural Walls" },
  { at: 0.32, label: "Installing Doors, Windows & Roof" },
  { at: 0.46, label: "Adding Interior Lighting" },
  { at: 0.56, label: "Furnishing Living, Dining & Bedroom" },
  { at: 0.78, label: "Customizing Finishes & Palette" },
  { at: 0.93, label: "Completed Luxury Home" },
];

function getPhaseLabel(p: number): string {
  let label = PHASES[0].label;
  for (const ph of PHASES) {
    if (p >= ph.at) label = ph.label;
  }
  return label;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const seg = (p: number, a: number, b: number) => easeOut((p - a) / (b - a));

/* Error boundary so non-WebGL browsers show a graceful architectural fallback */
class WebGLBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function ArchitecturalScene({
  durationSec,
  loop,
  onProgress,
  onComplete,
}: {
  durationSec: number;
  loop: boolean;
  onProgress?: (progress: number, phaseLabel: string) => void;
  onComplete?: () => void;
}) {
  const { camera } = useThree();
  const elapsedRef = useRef(0);
  const completedRef = useRef(false);
  const lastReportRef = useRef(-1);

  // Refs for animated assemblies
  const foundationRef = useRef<THREE.Group | null>(null);
  const floorRef = useRef<THREE.Mesh | null>(null);
  const wallsRef = useRef<THREE.Group | null>(null);
  const openingsRef = useRef<THREE.Group | null>(null);
  const roofRef = useRef<THREE.Group | null>(null);
  const chandelierRef = useRef<THREE.Group | null>(null);
  const interiorLightRef = useRef<THREE.PointLight | null>(null);
  const doorLeafRef = useRef<THREE.Group | null>(null);

  // Furniture glide-in refs
  const rugRef = useRef<THREE.Mesh | null>(null);
  const sofaRef = useRef<THREE.Group | null>(null);
  const coffeeRef = useRef<THREE.Group | null>(null);
  const chairRef = useRef<THREE.Group | null>(null);
  const diningRef = useRef<THREE.Group | null>(null);
  const kitchenRef = useRef<THREE.Group | null>(null);
  const bedRef = useRef<THREE.Group | null>(null);
  const plant1Ref = useRef<THREE.Group | null>(null);
  const lampRef = useRef<THREE.Group | null>(null);

  // Live color-morph materials
  const featureWallMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const mainWallMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const floorMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const sofaMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const woodTex = useMemo(
    () => getProceduralTexture(getMaterialById("wood-oak"), "#C4A47E", 2.2, 0),
    []
  );
  const marbleTex = useMemo(
    () =>
      getProceduralTexture(getMaterialById("marble-carrara"), "#F0EDE8", 1.5, 0),
    []
  );

  // Palette color objects for smooth transitions
  const cCream = useMemo(() => new THREE.Color("#EFECE6"), []);
  const cPowder = useMemo(() => new THREE.Color("#BFD8EF"), []);
  const cMaroon = useMemo(() => new THREE.Color("#860239"), []);
  const cOak = useMemo(() => new THREE.Color("#C4A47E"), []);
  const cWalnut = useMemo(() => new THREE.Color("#856244"), []);
  const cSofaVelvet = useMemo(() => new THREE.Color("#7E3A54"), []);
  const cSofaLinen = useMemo(() => new THREE.Color("#C7BFB5"), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const raw = elapsedRef.current / durationSec;
    const p = loop ? raw % 1 : Math.min(1, raw);

    if (onProgress && Math.abs(p - lastReportRef.current) > 0.008) {
      lastReportRef.current = p;
      onProgress(p, getPhaseLabel(p));
    }
    if (!loop && p >= 1 && !completedRef.current) {
      completedRef.current = true;
      onComplete?.();
    }

    // Gentle architectural 3/4 orbit keeping house 75-85% of frame
    const angle = 0.68 + Math.sin(p * Math.PI * 1.15 - 0.3) * 0.24;
    const dist = 22.5 - easeInOut(seg(p, 0.75, 1.0)) * 2.2;
    const camY = 12.2 - easeInOut(seg(p, 0.75, 1.0)) * 1.4;
    camera.position.set(Math.sin(angle) * dist, camY, Math.cos(angle) * dist);
    camera.lookAt(0, 2.3, 0);

    // 1. Foundation rises (0.00 - 0.16)
    const fT = seg(p, 0.0, 0.16);
    if (foundationRef.current) {
      foundationRef.current.scale.set(1, Math.max(0.01, fT), 1);
      foundationRef.current.position.y = -0.35 + fT * 0.35;
    }

    // 2. Floor glides in (0.08 - 0.22)
    const flT = seg(p, 0.08, 0.22);
    if (floorRef.current) {
      floorRef.current.visible = flT > 0.01;
      floorRef.current.scale.set(flT, 1, flT);
    }

    // 3. Walls rise (0.14 - 0.34)
    const wT = seg(p, 0.14, 0.34);
    if (wallsRef.current) {
      wallsRef.current.visible = wT > 0.01;
      wallsRef.current.scale.set(1, Math.max(0.01, wT), 1);
    }

    // 4. Doors & Windows slot in (0.28 - 0.44)
    const oT = seg(p, 0.28, 0.44);
    if (openingsRef.current) {
      openingsRef.current.visible = oT > 0.01;
      openingsRef.current.position.y = (1 - oT) * 2.6;
    }
    if (doorLeafRef.current) {
      const openSwing = seg(p, 0.4, 0.62) * 0.48;
      doorLeafRef.current.rotation.y = openSwing;
    }

    // 5. Cutaway Roof Canopy lowers (0.36 - 0.5)
    const rT = seg(p, 0.36, 0.5);
    if (roofRef.current) {
      roofRef.current.visible = rT > 0.01;
      roofRef.current.position.y = (1 - rT) * 6;
    }

    // 6. Chandelier & Interior Warm Lights turn on (0.44 - 0.58)
    const lT = seg(p, 0.44, 0.58);
    if (chandelierRef.current) {
      chandelierRef.current.visible = lT > 0.01;
      chandelierRef.current.position.y = 7.4 + (1 - lT) * 3;
    }
    if (interiorLightRef.current) {
      interiorLightRef.current.intensity = lT * 32;
    }

    // 7. Furniture moves smoothly into position (0.50 - 0.80)
    const place = (
      ref: React.RefObject<THREE.Object3D | null>,
      start: number,
      end: number,
      tx: number,
      ty: number,
      tz: number,
      fromOffset: [number, number, number]
    ) => {
      const obj = ref.current;
      if (!obj) return;
      const t = seg(p, start, end);
      obj.visible = t > 0.005;
      obj.position.set(
        tx + (1 - t) * fromOffset[0],
        ty + (1 - t) * fromOffset[1],
        tz + (1 - t) * fromOffset[2]
      );
      const sc = 0.88 + 0.12 * t;
      obj.scale.set(sc, sc, sc);
    };

    place(rugRef, 0.48, 0.58, -3.2, 0.04, 1.4, [0, 0.4, 0]);
    place(sofaRef, 0.52, 0.64, -3.2, 0, -0.5, [-2.5, 1.8, -1.5]);
    place(coffeeRef, 0.56, 0.67, -3.2, 0, 2.0, [0, 2.2, 1.8]);
    place(chairRef, 0.59, 0.7, -6.2, 0, 1.8, [-2.4, 1.8, 0.8]);
    place(diningRef, 0.61, 0.73, 3.8, 0, 2.2, [2.2, 2.2, 1.4]);
    place(kitchenRef, 0.63, 0.75, 4.6, 0, -3.6, [0, 2.2, -2.0]);
    place(bedRef, 0.66, 0.78, -4.4, 0, -3.2, [0, 2.4, -2.0]);
    place(lampRef, 0.7, 0.8, 0.2, 0, -0.2, [0, 2.6, 0]);
    place(plant1Ref, 0.72, 0.82, 6.8, 0, 3.2, [1.5, 2.2, 1.2]);

    // 8. Smooth Interior Color & Material Customization (0.76 - 0.94)
    if (featureWallMatRef.current) {
      if (p < 0.78) {
        featureWallMatRef.current.color.copy(cCream);
      } else if (p < 0.87) {
        const t = easeInOut((p - 0.78) / 0.09);
        tempColor.copy(cCream).lerp(cPowder, t);
        featureWallMatRef.current.color.copy(tempColor);
      } else {
        const t = easeInOut((p - 0.87) / 0.07);
        tempColor.copy(cPowder).lerp(cMaroon, t);
        featureWallMatRef.current.color.copy(tempColor);
      }
    }

    if (mainWallMatRef.current) {
      const warmShift = easeInOut(seg(p, 0.8, 0.94));
      tempColor.copy(cCream).lerp(new THREE.Color("#F5EFE6"), warmShift);
      mainWallMatRef.current.color.copy(tempColor);
    }

    if (floorMatRef.current) {
      const t = easeInOut(seg(p, 0.82, 0.95));
      tempColor.copy(cOak).lerp(cWalnut, t * 0.45);
      floorMatRef.current.color.copy(tempColor);
    }

    if (sofaMatRef.current) {
      const t = easeInOut(seg(p, 0.78, 0.92));
      tempColor.copy(cSofaLinen).lerp(cSofaVelvet, t);
      sofaMatRef.current.color.copy(tempColor);
    }
  });

  return (
    <>
      <color attach="background" args={["#1c1218"]} />
      <fog attach="fog" args={["#1c1218", 34, 70]} />

      {/* Natural + Ambient Lighting */}
      <hemisphereLight args={["#DCEBFA", "#3d3036", 0.72]} />
      <ambientLight intensity={0.38} />
      <directionalLight
        position={[18, 24, 16]}
        intensity={1.55}
        color="#fff2dc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-14, 12, -10]} intensity={0.45} color="#BFD8EF" />
      <pointLight
        ref={interiorLightRef}
        position={[0, 6.2, 0.5]}
        intensity={0}
        distance={26}
        decay={2}
        color="#ffe2ad"
        castShadow
      />

      {/* Grounded contact shadow plane */}
      <ContactShadows
        position={[0, -0.45, 0]}
        opacity={0.48}
        scale={34}
        blur={2.2}
        far={10}
      />

      {/* 1. Concrete Foundation Pad */}
      <group ref={foundationRef} position={[0, 0, 0]}>
        <mesh position={[0, -0.25, 0]} receiveShadow castShadow>
          <boxGeometry args={[17.2, 0.5, 11.4]} />
          <meshStandardMaterial color="#594f55" roughness={0.85} />
        </mesh>
        {/* Step patio accent */}
        <mesh position={[-1.4, -0.32, 6.4]} receiveShadow>
          <boxGeometry args={[4.8, 0.36, 1.6]} />
          <meshStandardMaterial color="#6e6369" roughness={0.8} />
        </mesh>
      </group>

      {/* 2. Interior Floor Slab with Wood PBR Texture */}
      <mesh ref={floorRef} position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[16.2, 0.08, 10.4]} />
        <meshStandardMaterial
          ref={floorMatRef}
          color="#C4A47E"
          map={woodTex ?? undefined}
          roughness={0.55}
          metalness={0.05}
        />
      </mesh>

      {/* 3. Architectural Walls with REAL Window & Door Cutouts */}
      <group ref={wallsRef}>
        {/* Back wall left segment (beside panoramic window) */}
        <mesh position={[-5.7, 3.7, -5.0]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 7.4, 0.4]} />
          <meshStandardMaterial ref={featureWallMatRef} color="#EFECE6" roughness={0.78} />
        </mesh>
        {/* Back wall under window (sill) */}
        <mesh position={[-0.2, 1.1, -5.0]} castShadow receiveShadow>
          <boxGeometry args={[6.2, 2.2, 0.4]} />
          <meshStandardMaterial ref={mainWallMatRef} color="#EFECE6" roughness={0.78} />
        </mesh>
        {/* Back wall lintel above window */}
        <mesh position={[-0.2, 6.65, -5.0]} castShadow receiveShadow>
          <boxGeometry args={[6.2, 1.5, 0.4]} />
          <meshStandardMaterial color="#EFECE6" roughness={0.78} />
        </mesh>
        {/* Back wall right segment */}
        <mesh position={[5.5, 3.7, -5.0]} castShadow receiveShadow>
          <boxGeometry args={[5.2, 7.4, 0.4]} />
          <meshStandardMaterial color="#EFECE6" roughness={0.78} />
        </mesh>

        {/* Left Exterior Wall with Side Window Cutout */}
        <mesh position={[-8.0, 3.7, -3.1]} castShadow receiveShadow>
          <boxGeometry args={[0.4, 7.4, 4.2]} />
          <meshStandardMaterial color="#E6DFD6" roughness={0.78} />
        </mesh>
        <mesh position={[-8.0, 1.1, 1.1]} castShadow receiveShadow>
          <boxGeometry args={[0.4, 2.2, 4.2]} />
          <meshStandardMaterial color="#E6DFD6" roughness={0.78} />
        </mesh>
        <mesh position={[-8.0, 6.6, 1.1]} castShadow receiveShadow>
          <boxGeometry args={[0.4, 1.6, 4.2]} />
          <meshStandardMaterial color="#E6DFD6" roughness={0.78} />
        </mesh>
        <mesh position={[-8.0, 3.7, 4.2]} castShadow receiveShadow>
          <boxGeometry args={[0.4, 7.4, 2.0]} />
          <meshStandardMaterial color="#E6DFD6" roughness={0.78} />
        </mesh>

        {/* Low Front Cutaway Partition with Entrance Door Opening */}
        <mesh position={[-5.7, 1.7, 5.0]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 3.4, 0.36]} />
          <meshStandardMaterial color="#DFD7CC" roughness={0.8} />
        </mesh>
        {/* Interior Partial Room Divider */}
        <mesh position={[1.1, 3.4, -2.5]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 6.8, 4.8]} />
          <meshStandardMaterial color="#E8E1D7" roughness={0.8} />
        </mesh>
      </group>

      {/* 4. Realistic Doors (Frame + Leaf + Handle) & Windows (Frame + Mullion + Glass) */}
      <group ref={openingsRef}>
        {/* Back Panoramic Window */}
        <group position={[-0.2, 4.05, -5.0]}>
          <mesh position={[0, 1.85, 0]}>
            <boxGeometry args={[6.2, 0.16, 0.5]} />
            <meshStandardMaterial color="#3A2F33" roughness={0.35} metalness={0.45} />
          </mesh>
          <mesh position={[0, -1.85, 0]}>
            <boxGeometry args={[6.2, 0.18, 0.56]} />
            <meshStandardMaterial color="#3A2F33" roughness={0.35} metalness={0.45} />
          </mesh>
          <mesh position={[-3.04, 0, 0]}>
            <boxGeometry args={[0.16, 3.7, 0.5]} />
            <meshStandardMaterial color="#3A2F33" roughness={0.35} metalness={0.45} />
          </mesh>
          <mesh position={[3.04, 0, 0]}>
            <boxGeometry args={[0.16, 3.7, 0.5]} />
            <meshStandardMaterial color="#3A2F33" roughness={0.35} metalness={0.45} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.1, 3.6, 0.16]} />
            <meshStandardMaterial color="#3A2F33" roughness={0.35} metalness={0.45} />
          </mesh>
          <mesh>
            <boxGeometry args={[6.0, 3.55, 0.06]} />
            <meshPhysicalMaterial
              color="#BFD8EF"
              transparent
              opacity={0.34}
              roughness={0.08}
              metalness={0.12}
            />
          </mesh>
        </group>

        {/* Left Side Window */}
        <group position={[-8.0, 4.0, 1.1]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 1.8, 0]}>
            <boxGeometry args={[4.2, 0.16, 0.5]} />
            <meshStandardMaterial color="#3A2F33" roughness={0.35} metalness={0.45} />
          </mesh>
          <mesh position={[0, -1.8, 0]}>
            <boxGeometry args={[4.2, 0.18, 0.56]} />
            <meshStandardMaterial color="#3A2F33" roughness={0.35} metalness={0.45} />
          </mesh>
          <mesh>
            <boxGeometry args={[4.0, 3.5, 0.06]} />
            <meshPhysicalMaterial
              color="#BFD8EF"
              transparent
              opacity={0.34}
              roughness={0.08}
              metalness={0.12}
            />
          </mesh>
        </group>

        {/* Front Entrance Door with Hinged Leaf & Brass Handle */}
        <group position={[-2.4, 2.75, 5.0]}>
          <mesh position={[-1.08, 0, 0]} castShadow>
            <boxGeometry args={[0.18, 5.5, 0.52]} />
            <meshStandardMaterial color="#4A3528" roughness={0.5} />
          </mesh>
          <mesh position={[1.08, 0, 0]} castShadow>
            <boxGeometry args={[0.18, 5.5, 0.52]} />
            <meshStandardMaterial color="#4A3528" roughness={0.5} />
          </mesh>
          <mesh position={[0, 2.7, 0]} castShadow>
            <boxGeometry args={[2.32, 0.2, 0.52]} />
            <meshStandardMaterial color="#4A3528" roughness={0.5} />
          </mesh>
          {/* Animated Door Leaf */}
          <group ref={doorLeafRef} position={[-1.0, 0, 0]}>
            <mesh position={[1.0, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.98, 5.32, 0.16]} />
              <meshStandardMaterial color="#7C563C" roughness={0.48} />
            </mesh>
            {/* Brass door handle */}
            <mesh position={[1.7, -0.25, 0.14]}>
              <sphereGeometry args={[0.1, 14, 14]} />
              <meshStandardMaterial color="#f8be38" metalness={0.92} roughness={0.2} />
            </mesh>
          </group>
        </group>
      </group>

      {/* 5. Cutaway Modern Roof Canopy with Gold Fascia */}
      <group ref={roofRef}>
        <mesh position={[-4.2, 7.55, -3.5]} castShadow receiveShadow>
          <boxGeometry args={[8.8, 0.36, 3.8]} />
          <meshStandardMaterial color="#F8F7F5" roughness={0.85} />
        </mesh>
        <mesh position={[4.2, 7.55, -3.5]} castShadow receiveShadow>
          <boxGeometry args={[8.8, 0.36, 3.8]} />
          <meshStandardMaterial color="#F8F7F5" roughness={0.85} />
        </mesh>
        {/* Gold architectural fascia accent */}
        <mesh position={[0, 7.55, -1.58]}>
          <boxGeometry args={[17.2, 0.14, 0.12]} />
          <meshStandardMaterial color="#f8be38" metalness={0.88} roughness={0.25} />
        </mesh>
      </group>

      {/* 6. Ring Chandelier */}
      <group ref={chandelierRef} position={[0, 7.4, 0.5]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.35, 0.08, 12, 36]} />
          <meshStandardMaterial
            color="#f8be38"
            emissive="#ffcf6e"
            emissiveIntensity={0.95}
            metalness={0.88}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* 7. Interior Furniture (Visibly Moves In) */}
      {/* Woven Area Rug */}
      <mesh ref={rugRef} receiveShadow>
        <boxGeometry args={[6.4, 0.06, 4.4]} />
        <meshStandardMaterial color="#D5CCC1" roughness={0.95} />
      </mesh>

      {/* 3-Seat Velvet Sofa */}
      <group ref={sofaRef}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 0.65, 2.0]} />
          <meshStandardMaterial ref={sofaMatRef} color="#C7BFB5" roughness={0.86} />
        </mesh>
        <mesh position={[0, 1.15, -0.7]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 1.15, 0.52]} />
          <meshStandardMaterial color="#7E3A54" roughness={0.85} />
        </mesh>
        <mesh position={[-2.18, 0.88, 0]} castShadow>
          <boxGeometry args={[0.44, 0.85, 2.0]} />
          <meshStandardMaterial color="#7E3A54" roughness={0.85} />
        </mesh>
        <mesh position={[2.18, 0.88, 0]} castShadow>
          <boxGeometry args={[0.44, 0.85, 2.0]} />
          <meshStandardMaterial color="#7E3A54" roughness={0.85} />
        </mesh>
      </group>

      {/* Marble Coffee Table */}
      <group ref={coffeeRef}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.18, 1.4]} />
          <meshStandardMaterial
            color="#F0EDE8"
            map={marbleTex ?? undefined}
            roughness={0.22}
          />
        </mesh>
        {[
          [-1.1, -0.5],
          [1.1, -0.5],
          [-1.1, 0.5],
          [1.1, 0.5],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.34, lz]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 0.68, 10]} />
            <meshStandardMaterial color="#f8be38" metalness={0.9} roughness={0.25} />
          </mesh>
        ))}
      </group>

      {/* Powder-Blue Accent Armchair */}
      <group ref={chairRef} rotation={[0, 0.65, 0]}>
        <mesh position={[0, 0.52, 0]} castShadow>
          <boxGeometry args={[1.6, 0.55, 1.6]} />
          <meshStandardMaterial color="#BFD8EF" roughness={0.84} />
        </mesh>
        <mesh position={[0, 1.12, -0.55]} castShadow>
          <boxGeometry args={[1.6, 1.0, 0.4]} />
          <meshStandardMaterial color="#BFD8EF" roughness={0.84} />
        </mesh>
      </group>

      {/* Dining Table & Chairs */}
      <group ref={diningRef}>
        <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.8, 0.18, 2.1]} />
          <meshStandardMaterial color="#8F6B4B" roughness={0.48} />
        </mesh>
        {[
          [-1.6, -0.8],
          [1.6, -0.8],
          [-1.6, 0.8],
          [1.6, 0.8],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.78, lz]} castShadow>
            <boxGeometry args={[0.16, 1.56, 0.16]} />
            <meshStandardMaterial color="#4A3628" roughness={0.55} />
          </mesh>
        ))}
        {/* 4 Dining Chairs */}
        {[
          [-1.0, -1.35],
          [1.0, -1.35],
          [-1.0, 1.35],
          [1.0, 1.35],
        ].map(([cx, cz], i) => (
          <mesh key={i} position={[cx, 0.72, cz]} castShadow>
            <boxGeometry args={[0.9, 1.1, 0.9]} />
            <meshStandardMaterial color="#5E4652" roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* Kitchen Counter & Cabinets */}
      <group ref={kitchenRef}>
        <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.4, 2.2, 1.8]} />
          <meshStandardMaterial color="#443c40" roughness={0.55} />
        </mesh>
        <mesh position={[0, 2.26, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.5, 0.16, 1.9]} />
          <meshStandardMaterial
            color="#F0EDE8"
            map={marbleTex ?? undefined}
            roughness={0.25}
          />
        </mesh>
        {/* Stovetop accent */}
        <mesh position={[-1.2, 2.36, 0]}>
          <boxGeometry args={[1.4, 0.04, 1.0]} />
          <meshStandardMaterial color="#18181b" roughness={0.2} metalness={0.6} />
        </mesh>
      </group>

      {/* Platform Bed */}
      <group ref={bedRef}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.8, 0.75, 4.1]} />
          <meshStandardMaterial color="#6B4E37" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.98, 0.1]} castShadow>
          <boxGeometry args={[3.5, 0.5, 3.6]} />
          <meshStandardMaterial color="#F2EFEA" roughness={0.92} />
        </mesh>
        <mesh position={[0, 1.55, -1.88]} castShadow>
          <boxGeometry args={[3.9, 2.2, 0.28]} />
          <meshStandardMaterial color="#860239" roughness={0.82} />
        </mesh>
        <mesh position={[-0.85, 1.32, -1.15]} castShadow>
          <boxGeometry args={[1.3, 0.28, 0.75]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
        </mesh>
        <mesh position={[0.85, 1.32, -1.15]} castShadow>
          <boxGeometry args={[1.3, 0.28, 0.75]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
        </mesh>
      </group>

      {/* Arc Brass Floor Lamp */}
      <group ref={lampRef}>
        <mesh position={[0, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.5, 0.16, 18]} />
          <meshStandardMaterial color="#2f272b" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 2.2, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 4.2, 10]} />
          <meshStandardMaterial color="#f8be38" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[0, 4.2, 0]}>
          <cylinderGeometry args={[0.38, 0.55, 0.75, 18, 1, true]} />
          <meshStandardMaterial
            color="#fff2d0"
            emissive="#ffd16e"
            emissiveIntensity={0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Potted Indoor Plant */}
      <group ref={plant1Ref}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.5, 0.38, 1.1, 16]} />
          <meshStandardMaterial color="#DFD7CC" roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.9, 0]} castShadow>
          <dodecahedronGeometry args={[0.78, 0]} />
          <meshStandardMaterial color="#4A6B4A" roughness={0.84} />
        </mesh>
      </group>
    </>
  );
}

export default function ConstructionVideo({
  src,
  durationSec = 12,
  className = "",
  onProgress,
  onComplete,
  loop = true,
}: ConstructionVideoProps) {
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) setFallback(true);
    } catch {
      setFallback(true);
    }
  }, []);

  if (src) {
    return (
      <video
        src={src}
        autoPlay
        muted
        loop={loop}
        playsInline
        preload="auto"
        onEnded={onComplete}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const staticFallback = (
    <div className={`flex h-full w-full items-center justify-center bg-[#21151B] ${className}`}>
      <div className="text-center">
        <p className="font-serif text-2xl text-[#f8be38]">ORYN STUDIO</p>
        <p className="mt-1 text-xs text-[#BFD8EF]">
          Interactive 3D Architectural Experience
        </p>
      </div>
    </div>
  );

  if (fallback) return staticFallback;

  return (
    <div className={`relative h-full w-full ${className}`}>
      <WebGLBoundary fallback={staticFallback}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 40, near: 0.1, far: 150, position: [14, 12, 16] }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <ArchitecturalScene
            durationSec={durationSec}
            loop={loop}
            onProgress={onProgress}
            onComplete={onComplete}
          />
        </Canvas>
      </WebGLBoundary>
    </div>
  );
}
