import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Grid, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { Play, Pause, RotateCcw, X, Footprints } from "lucide-react";
import { useEditorStore } from "../store/editorStore";
import { RoomMesh3D } from "../three/RoomMesh3D";
import { RoofMesh3D } from "../three/RoofMesh3D";

interface Waypoint {
  label: string;
  pos: [number, number, number];
  look: [number, number, number];
}

function TourCamera({
  waypoints,
  playing,
  restartSeq,
  onLabelChange,
  onFinished,
  onUserInteract,
}: {
  waypoints: Waypoint[];
  playing: boolean;
  restartSeq: number;
  onLabelChange: (label: string) => void;
  onFinished: () => void;
  onUserInteract: () => void;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const segIdx = useRef(0);
  const segT = useRef(0);
  const targetVec = useMemo(() => new THREE.Vector3(), []);
  const posVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    segIdx.current = 0;
    segT.current = 0;
    if (waypoints[0]) {
      camera.position.set(...waypoints[0].pos);
      if (controlsRef.current) {
        controlsRef.current.target.set(...waypoints[0].look);
        controlsRef.current.update();
      } else {
        camera.lookAt(...waypoints[0].look);
      }
      onLabelChange(waypoints[0].label);
    }
  }, [restartSeq, waypoints, camera, onLabelChange]);

  useFrame((_, delta) => {
    if (!playing || waypoints.length < 2) return;
    const dt = Math.min(delta, 0.05);
    const speed = 0.2; // relaxed smooth ~5s per room stop
    segT.current += dt * speed;

    if (segT.current >= 1) {
      segT.current = 0;
      if (segIdx.current < waypoints.length - 2) {
        segIdx.current += 1;
        onLabelChange(waypoints[segIdx.current + 1].label);
      } else {
        onFinished();
        return;
      }
    }

    const a = waypoints[segIdx.current];
    const b = waypoints[segIdx.current + 1];
    const t = segT.current;
    const s = t * t * (3 - 2 * t);

    posVec.set(
      THREE.MathUtils.lerp(a.pos[0], b.pos[0], s),
      THREE.MathUtils.lerp(a.pos[1], b.pos[1], s),
      THREE.MathUtils.lerp(a.pos[2], b.pos[2], s)
    );
    targetVec.set(
      THREE.MathUtils.lerp(a.look[0], b.look[0], s),
      THREE.MathUtils.lerp(a.look[1], b.look[1], s),
      THREE.MathUtils.lerp(a.look[2], b.look[2], s)
    );

    camera.position.copy(posVec);
    if (controlsRef.current) {
      controlsRef.current.target.copy(targetVec);
      controlsRef.current.update();
    } else {
      camera.lookAt(targetVec);
    }
  });

  // Full 360° interactive camera rotation (horizontal & vertical) throughout the tour
  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan
      enableZoom
      minDistance={3}
      maxDistance={90}
      maxPolarAngle={Math.PI * 0.495}
      onStart={onUserInteract}
    />
  );
}

interface HouseTourModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Full-screen cinematic House Tour Preview built directly from the user's
 * ACTUAL saved project (rooms, floors, doors, windows, furniture, roof & materials).
 */
export default function HouseTourModal({ open, onClose }: HouseTourModalProps) {
  const { rooms, floors, balconies, separateWallPairs, customWalls, settings } =
    useEditorStore();
  const [playing, setPlaying] = useState(true);
  const [restartSeq, setRestartSeq] = useState(0);
  const [currentLabel, setCurrentLabel] = useState("Exterior Entrance");

  // Compute dynamic real-project waypoints starting outside the front door
  const waypoints = useMemo<Waypoint[]>(() => {
    if (!rooms.length) {
      return [
        { label: "Empty Site", pos: [12, 8, 16], look: [0, 2, 0] },
        { label: "Overview", pos: [-12, 10, 14], look: [0, 2, 0] },
      ];
    }

    const first = rooms[0];
    const fl0 = floors.find((f) => f.id === (first.floorId ?? "floor-ground"));
    const ey0 = fl0?.elevationY ?? 0;
    const door = first.doors[0];
    const doorX = door
      ? first.x + door.offset + door.width / 2
      : first.x + first.width / 2;
    const doorZ = first.y + first.height;

    const list: Waypoint[] = [
      {
        label: "Outside Exterior Entrance",
        pos: [doorX + 6, ey0 + 10.5, doorZ + 28],
        look: [doorX, ey0 + 4.2, doorZ],
      },
      {
        label: "Approaching Front Door",
        pos: [doorX, ey0 + 6.4, doorZ + 11],
        look: [first.x + first.width / 2, ey0 + 4.0, first.y + first.height * 0.4],
      },
    ];

    rooms.forEach((r) => {
      const fl = floors.find((f) => f.id === (r.floorId ?? "floor-ground"));
      const ey = fl?.elevationY ?? 0;
      const cx = r.x + r.width / 2;
      const cz = r.y + r.height / 2;
      const roomLabel = `${fl?.name ?? "Ground Floor"} · ${r.name}`;
      // Four-direction panoramic inspection inside every room (Front, Right, Back, Left)
      list.push(
        {
          label: `${roomLabel} (Front)`,
          pos: [cx, ey + 6.4, cz + r.height * 0.42],
          look: [cx, ey + 3.0, cz - r.height * 0.4],
        },
        {
          label: `${roomLabel} (Right)`,
          pos: [cx - r.width * 0.38, ey + 6.4, cz],
          look: [cx + r.width * 0.4, ey + 3.0, cz],
        },
        {
          label: `${roomLabel} (Back)`,
          pos: [cx, ey + 6.4, cz - r.height * 0.42],
          look: [cx, ey + 3.0, cz + r.height * 0.4],
        },
        {
          label: `${roomLabel} (Left)`,
          pos: [cx + r.width * 0.38, ey + 6.4, cz],
          look: [cx - r.width * 0.4, ey + 3.0, cz],
        }
      );
    });

    // Smooth Top-View layout inspection
    const maxW = Math.max(...rooms.map((r) => r.x + r.width));
    const maxD = Math.max(...rooms.map((r) => r.y + r.height));
    list.push({
      label: "Top View · Complete Floor Plan",
      pos: [maxW / 2, Math.max(30, Math.max(maxW, maxD) * 1.45), maxD / 2 + 0.1],
      look: [maxW / 2, 0, maxD / 2],
    });

    // Wide 360° architectural pullback
    list.push({
      label: "360° Home Overview (Drag to Orbit)",
      pos: [maxW + 28, 28, maxD + 30],
      look: [maxW / 2, 4, maxD / 2],
    });

    return list;
  }, [rooms, floors]);

  const roofBounds = useMemo(() => {
    if (!rooms.length) return null;
    let minX = Infinity,
      maxX = -Infinity,
      minZ = Infinity,
      maxZ = -Infinity,
      baseY = 0;
    rooms.forEach((r) => {
      const fl = floors.find((f) => f.id === (r.floorId ?? "floor-ground"));
      minX = Math.min(minX, r.x);
      maxX = Math.max(maxX, r.x + r.width);
      minZ = Math.min(minZ, r.y);
      maxZ = Math.max(maxZ, r.y + r.height);
      baseY = Math.max(baseY, (fl?.elevationY ?? 0) + (r.ceilingHeight || 10));
    });
    return { minX, maxX, minZ, maxZ, baseY };
  }, [rooms, floors]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-[#150c11] text-white">
      {/* Top Preview Bar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 bg-[#170e13] px-4">
        <div className="flex items-center gap-2.5">
          <Footprints size={15} className="text-[#f8be38]" />
          <span className="font-serif text-base font-medium">
            ORYN <span className="text-[#f8be38]">House Tour Preview</span>
          </span>
          <span className="rounded-full bg-[#860239]/60 px-2.5 py-0.5 text-[10px] text-[#DCEBFA]">
            {currentLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-1 text-xs text-white/80 hover:border-[#f8be38] hover:text-[#f8be38]"
        >
          <X size={13} /> Exit Preview
        </button>
      </div>

      {/* Real 3D Walkthrough Canvas */}
      <div className="relative min-h-0 flex-1">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 62, near: 0.1, far: 400, position: [28, 13, 38] }}
        >
          <color attach="background" args={["#231a1f"]} />
          <fog attach="fog" args={["#231a1f", 42, 120]} />
          <hemisphereLight args={["#DCEBFA", "#443c40", 0.75]} />
          <ambientLight intensity={0.45} />
          <directionalLight
            position={[24, 34, 20]}
            intensity={1.55}
            color="#fff4e0"
            castShadow
            shadow-mapSize={[2048, 2048]}
          />
          <Grid args={[140, 140]} cellSize={2} sectionSize={10} cellColor="#5a4c53" sectionColor="#7a6670" infiniteGrid position={[0, -0.22, 0]} />
          <ContactShadows position={[0, -0.19, 0]} opacity={0.42} scale={60} blur={2} far={12} />

          {rooms.map((r) => {
            const fl = floors.find((f) => f.id === (r.floorId ?? "floor-ground"));
            return (
              <RoomMesh3D
                key={r.id}
                room={r}
                elevationY={fl?.elevationY ?? 0}
                allRooms={rooms.filter(
                  (o) => (o.floorId ?? "floor-ground") === (r.floorId ?? "floor-ground")
                )}
                separateWallPairs={separateWallPairs}
                selectedElementIds={[]}
                onSelect={() => {}}
                showCeiling={true}
                showOpenings={true}
                showFurniture={true}
                showWalls={true}
                textureScale={settings.textureScale}
                textureRotation={settings.textureRotation}
              />
            );
          })}

          {balconies.map((b) => {
            const fl = floors.find((f) => f.id === b.floorId);
            return (
              <mesh
                key={b.id}
                position={[b.x + b.width / 2, (fl?.elevationY ?? 0) - 0.1, b.y + b.depth / 2]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[b.width, 0.24, b.depth]} />
                <meshStandardMaterial color={b.floorColor} roughness={0.65} />
              </mesh>
            );
          })}

          {customWalls.map((w) => {
            const dx = w.x2 - w.x1;
            const dz = w.y2 - w.y1;
            const len = Math.hypot(dx, dz);
            if (len < 0.05) return null;
            return (
              <mesh
                key={w.id}
                position={[(w.x1 + w.x2) / 2, w.height / 2, (w.y1 + w.y2) / 2]}
                rotation={[0, -Math.atan2(dz, dx), 0]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[len, w.height, Math.max(0.25, w.thickness / 12)]} />
                <meshStandardMaterial color={w.color} roughness={0.8} />
              </mesh>
            );
          })}

          {roofBounds && settings.roofStyle !== "none" && (
            <RoofMesh3D
              style={settings.roofStyle}
              color={settings.roofColor}
              rise={settings.roofHeight}
              minX={roofBounds.minX}
              maxX={roofBounds.maxX}
              minZ={roofBounds.minZ}
              maxZ={roofBounds.maxZ}
              baseY={roofBounds.baseY}
            />
          )}

          <TourCamera
            waypoints={waypoints}
            playing={playing}
            restartSeq={restartSeq}
            onLabelChange={setCurrentLabel}
            onFinished={() => setPlaying(false)}
            onUserInteract={() => setPlaying(false)}
          />
        </Canvas>

        {/* Bottom Tour Controls */}
        <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#170e13]/90 px-3 py-1.5 shadow-2xl backdrop-blur-md">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#f8be38] px-4 py-1.5 text-xs font-semibold text-[#21151B] hover:bg-[#ffcf5d]"
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {playing ? "Pause" : "Resume"}
          </button>
          <button
            type="button"
            onClick={() => {
              setRestartSeq((s) => s + 1);
              setPlaying(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-white/85 hover:border-[#f8be38] hover:text-[#f8be38]"
          >
            <RotateCcw size={13} /> Restart
          </button>
        </div>
      </div>
    </div>
  );
}
