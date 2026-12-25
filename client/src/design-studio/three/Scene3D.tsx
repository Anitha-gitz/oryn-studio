import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Grid, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { useEditorStore } from "../store/editorStore";
import { RoomMesh3D } from "./RoomMesh3D";
import {
  Box,
  Compass,
  Eye,
  RotateCcw,
  Sun,
  Moon,
  Sunset,
  CloudSun,
} from "lucide-react";
import type { CameraPreset, LightingPreset } from "../types/design.types";

interface Scene3DProps {
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
}

function CameraController({
  center,
  size,
}: {
  center: [number, number, number];
  size: number;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const cameraPreset = useEditorStore((s) => s.cameraPreset);
  const resetTrigger = useEditorStore((s) => s.cameraResetTrigger);
  const keysRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = true;
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, []);

  useEffect(() => {
    const [cx, , cz] = center;
    const dist = Math.max(18, size * 1.45);
    const controls = controlsRef.current;

    if (cameraPreset === "top") {
      camera.position.set(cx, dist * 1.25, cz + 0.01);
      controls?.target.set(cx, 0, cz);
    } else if (cameraPreset === "front") {
      camera.position.set(cx, 6, cz + dist);
      controls?.target.set(cx, 4, cz);
    } else if (cameraPreset === "side") {
      camera.position.set(cx + dist, 6, cz);
      controls?.target.set(cx, 4, cz);
    } else if (cameraPreset === "walkthrough") {
      camera.position.set(cx, 5.4, cz + Math.max(4, size * 0.28));
      controls?.target.set(cx, 4.8, cz - 4);
    } else {
      camera.position.set(cx + dist * 0.72, dist * 0.62, cz + dist * 0.72);
      controls?.target.set(cx, 2.5, cz);
    }
    controls?.update();
  }, [cameraPreset, resetTrigger, center, size, camera]);

  // First-person WASD walkthrough movement
  useFrame((_, delta) => {
    if (cameraPreset !== "walkthrough") return;
    const speed = 10 * delta;
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, THREE.Object3D.DEFAULT_UP).normalize();

    const move = new THREE.Vector3();
    if (keysRef.current["w"] || keysRef.current["arrowup"]) move.add(forward);
    if (keysRef.current["s"] || keysRef.current["arrowdown"]) move.sub(forward);
    if (keysRef.current["d"] || keysRef.current["arrowright"]) move.add(right);
    if (keysRef.current["a"] || keysRef.current["arrowleft"]) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed);
      camera.position.add(move);
      if (controlsRef.current) {
        controlsRef.current.target.add(move);
        controlsRef.current.update();
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      maxPolarAngle={cameraPreset === "walkthrough" ? Math.PI * 0.75 : Math.PI * 0.495}
      minDistance={2}
      maxDistance={120}
    />
  );
}

export function Scene3D({ canvasRef }: Scene3DProps) {
  const {
    rooms,
    customWalls,
    selectedElementIds,
    setSelectedElement,
    settings,
    cameraPreset,
    setCameraPreset,
    triggerCameraReset,
    setLightingPreset,
    updateSettings,
  } = useEditorStore();

  const bounds = useMemo(() => {
    if (!rooms.length) {
      return { center: [0, 0, 0] as [number, number, number], size: 20 };
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    rooms.forEach((r) => {
      minX = Math.min(minX, r.x);
      maxX = Math.max(maxX, r.x + r.width);
      minZ = Math.min(minZ, r.y);
      maxZ = Math.max(maxZ, r.y + r.height);
    });
    return {
      center: [(minX + maxX) / 2, 0, (minZ + maxZ) / 2] as [number, number, number],
      size: Math.max(maxX - minX, maxZ - minZ, 12),
    };
  }, [rooms]);

  const bgColor =
    settings.lightingPreset === "night"
      ? "#151218"
      : settings.lightingPreset === "evening"
        ? "#241d26"
        : settings.lightingPreset === "golden"
          ? "#3b2c2a"
          : "#2b2328";

  const presets: { id: CameraPreset; label: string }[] = [
    { id: "perspective", label: "3D" },
    { id: "top", label: "Top" },
    { id: "front", label: "Front" },
    { id: "side", label: "Side" },
    { id: "walkthrough", label: "Walk" },
  ];

  const lightingOptions: { id: LightingPreset; label: string; icon: typeof Sun }[] = [
    { id: "daylight", label: "Day", icon: Sun },
    { id: "golden", label: "Gold", icon: Sunset },
    { id: "evening", label: "Dusk", icon: CloudSun },
    { id: "night", label: "Night", icon: Moon },
  ];

  return (
    <div className="relative h-full w-full select-none bg-[#21151B]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 46, near: 0.1, far: 300, position: [22, 18, 22] }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        onCreated={({ gl }) => {
          if (canvasRef && "current" in canvasRef) {
            (canvasRef as React.MutableRefObject<HTMLCanvasElement | null>).current =
              gl.domElement;
          }
        }}
        onPointerMissed={() => setSelectedElement(null)}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[bgColor, 48, 120]} />

        {/* Ambient & Natural Lighting */}
        <hemisphereLight
          args={[
            settings.lightingPreset === "night" ? "#4e5d82" : "#dcebfa",
            "#443c40",
            settings.ambientIntensity * 0.85,
          ]}
        />
        <ambientLight intensity={settings.ambientIntensity * 0.45} />
        <directionalLight
          position={[bounds.center[0] + 22, 32, bounds.center[2] + 18]}
          intensity={settings.directionalIntensity}
          color={settings.sunColor}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-30}
          shadow-camera-right={30}
          shadow-camera-top={30}
          shadow-camera-bottom={-30}
          shadow-bias={-0.0005}
        />

        {/* Interior Point Lights */}
        {settings.layers.lighting &&
          settings.pointLights.map((pl) => (
            <group key={pl.id} position={[pl.x, pl.z, pl.y]}>
              <pointLight
                intensity={pl.intensity * 18}
                distance={32}
                decay={2}
                color={pl.color}
                castShadow
              />
              <mesh>
                <sphereGeometry args={[0.22, 12, 12]} />
                <meshBasicMaterial color={pl.color} />
              </mesh>
            </group>
          ))}

        {/* Ground Grid */}
        <Grid
          position={[bounds.center[0], -0.22, bounds.center[2]]}
          args={[120, 120]}
          cellSize={2}
          cellThickness={0.5}
          cellColor="#5a4c53"
          sectionSize={10}
          sectionThickness={1}
          sectionColor="#7a6670"
          fadeDistance={75}
          infiniteGrid
        />

        {/* Contact Shadows for grounded interior realism */}
        <ContactShadows
          position={[bounds.center[0], -0.19, bounds.center[2]]}
          opacity={0.4}
          scale={60}
          blur={2}
          far={12}
        />

        {/* Rooms */}
        {settings.layers.rooms &&
          rooms.map((room) => (
            <RoomMesh3D
              key={room.id}
              room={room}
              selectedElementIds={selectedElementIds}
              onSelect={setSelectedElement}
              showCeiling={settings.showCeiling}
              showOpenings={settings.layers.openings}
              showFurniture={settings.layers.furniture}
              showWalls={settings.layers.walls}
              textureScale={settings.textureScale}
              textureRotation={settings.textureRotation}
            />
          ))}

        {/* Custom Freehand Walls */}
        {settings.layers.walls &&
          customWalls.map((wall) => {
            const dx = wall.x2 - wall.x1;
            const dz = wall.y2 - wall.y1;
            const len = Math.sqrt(dx * dx + dz * dz);
            if (len < 0.05) return null;
            const angle = Math.atan2(dz, dx);
            const midX = (wall.x1 + wall.x2) / 2;
            const midZ = (wall.y1 + wall.y2) / 2;
            const thick = Math.max(0.25, wall.thickness / 12);

            return (
              <mesh
                key={wall.id}
                position={[midX, wall.height / 2, midZ]}
                rotation={[0, -angle, 0]}
                castShadow
                receiveShadow
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedElement(wall.id);
                }}
              >
                <boxGeometry args={[len, wall.height, thick]} />
                <meshStandardMaterial
                  color={selectedElementIds.includes(wall.id) ? "#f8be38" : wall.color}
                  roughness={0.8}
                />
              </mesh>
            );
          })}

        <CameraController center={bounds.center} size={bounds.size} />
      </Canvas>

      {/* Subtle Floating 3D Overlay Controls */}
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-md border border-white/10 bg-[#21151B]/80 px-2.5 py-1.5 backdrop-blur-md">
        <Box size={13} className="text-[#f8be38]" />
        <span className="text-[10px] font-medium tracking-wider text-white/85 uppercase">
          3D Live Engine
        </span>
        {cameraPreset === "walkthrough" && (
          <span className="ml-1 rounded bg-[#860239] px-1.5 py-0.5 text-[9px] text-[#DCEBFA]">
            WASD / Arrows
          </span>
        )}
      </div>

      {/* Camera Preset Bar */}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-lg border border-white/15 bg-[#21151B]/85 p-1 shadow-xl backdrop-blur-md">
        <Compass size={13} className="mx-1.5 text-[#BFD8EF]" />
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setCameraPreset(p.id)}
            className={`rounded px-2 py-1 text-[10px] font-medium transition ${
              cameraPreset === p.id
                ? "bg-[#860239] text-[#DCEBFA]"
                : "text-white/60 hover:bg-white/10 hover:text-white"
            }`}
          >
            {p.label}
          </button>
        ))}
        <div className="mx-1 h-4 w-px bg-white/15" />
        <button
          type="button"
          onClick={() => updateSettings({ showCeiling: !settings.showCeiling })}
          title="Toggle Ceiling"
          className={`flex items-center gap-1 rounded px-2 py-1 text-[10px] transition ${
            settings.showCeiling
              ? "bg-[#f8be38]/20 text-[#f8be38]"
              : "text-white/60 hover:bg-white/10 hover:text-white"
          }`}
        >
          <Eye size={12} />
          <span className="hidden sm:inline">Ceiling</span>
        </button>
        <button
          type="button"
          onClick={triggerCameraReset}
          title="Reset Camera"
          className="rounded p-1 text-white/60 transition hover:bg-white/10 hover:text-[#f8be38]"
        >
          <RotateCcw size={13} />
        </button>
      </div>

      {/* Quick Lighting Mood Switcher */}
      <div className="absolute top-3 right-3 flex items-center gap-1 rounded-lg border border-white/12 bg-[#21151B]/80 p-1 backdrop-blur-md">
        {lightingOptions.map((opt) => {
          const Icon = opt.icon;
          const active = settings.lightingPreset === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setLightingPreset(opt.id)}
              title={`${opt.label} Lighting`}
              className={`flex items-center gap-1 rounded px-2 py-1 text-[10px] transition ${
                active
                  ? "bg-[#f8be38] font-medium text-[#21151B]"
                  : "text-white/60 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={12} />
              <span className="hidden md:inline">{opt.label}</span>
            </button>
          );
        })}
      </div>

      {rooms.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="text-xs tracking-[0.2em] text-white/40 uppercase">
            Create a room to generate 3D architecture
          </p>
        </div>
      )}
    </div>
  );
}

export default Scene3D;
