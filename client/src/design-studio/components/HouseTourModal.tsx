import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Grid, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { Play, Pause, RotateCcw, X, Footprints, Download, Square } from "lucide-react";
import { useEditorStore } from "../store/editorStore";
import { RoomMesh3D } from "../three/RoomMesh3D";
import { RoofMesh3D } from "../three/RoofMesh3D";
import type { WallSide } from "../types/design.types";

interface Waypoint {
  label: string;
  pos: [number, number, number];
  look: [number, number, number];
}

function getDoorGeometry(
  room: { x: number; y: number; width: number; height: number },
  door?: { wall: WallSide; offset: number; width: number }
) {
  const wall: WallSide = door?.wall ?? "south";
  const mid = door
    ? door.offset + door.width / 2
    : wall === "north" || wall === "south"
      ? room.width / 2
      : room.height / 2;

  // Exact door center & outward normal for ANY wall direction
  if (wall === "north") {
    return { dx: room.x + mid, dz: room.y, nx: 0, nz: -1 };
  }
  if (wall === "south") {
    return { dx: room.x + mid, dz: room.y + room.height, nx: 0, nz: 1 };
  }
  if (wall === "west") {
    return { dx: room.x, dz: room.y + mid, nx: -1, nz: 0 };
  }
  return { dx: room.x + room.width, dz: room.y + mid, nx: 1, nz: 0 };
}

function TourCamera({
  waypoints,
  totalDurationSec,
  playing,
  restartSeq,
  onLabelChange,
  onProgress,
  onFinished,
  onUserInteract,
}: {
  waypoints: Waypoint[];
  totalDurationSec: number;
  playing: boolean;
  restartSeq: number;
  onLabelChange: (label: string) => void;
  onProgress: (p: number) => void;
  onFinished: () => void;
  onUserInteract: () => void;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const elapsedRef = useRef(0);
  const lastLabelRef = useRef("");
  const targetVec = useMemo(() => new THREE.Vector3(), []);
  const posVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    elapsedRef.current = 0;
    if (waypoints[0]) {
      camera.position.set(...waypoints[0].pos);
      if (controlsRef.current) {
        controlsRef.current.target.set(...waypoints[0].look);
        controlsRef.current.update();
      } else {
        camera.lookAt(...waypoints[0].look);
      }
      lastLabelRef.current = waypoints[0].label;
      onLabelChange(waypoints[0].label);
      onProgress(0);
    }
  }, [restartSeq, waypoints, camera, onLabelChange, onProgress]);

  useFrame((_, delta) => {
    if (!playing || waypoints.length < 2) return;
    const dt = Math.min(delta, 0.05);
    elapsedRef.current = Math.min(totalDurationSec, elapsedRef.current + dt);

    const overall = elapsedRef.current / Math.max(1, totalDurationSec);
    onProgress(overall);

    const segCount = waypoints.length - 1;
    const scaled = overall * segCount;
    const segIdx = Math.min(segCount - 1, Math.floor(scaled));
    const t = scaled - segIdx;
    const s = t * t * (3 - 2 * t);

    const a = waypoints[segIdx];
    const b = waypoints[segIdx + 1];

    if (b.label !== lastLabelRef.current) {
      lastLabelRef.current = b.label;
      onLabelChange(b.label);
    }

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

    if (elapsedRef.current >= totalDurationSec) {
      onFinished();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan
      enableZoom
      minDistance={3}
      maxDistance={100}
      maxPolarAngle={Math.PI * 0.495}
      onStart={onUserInteract}
    />
  );
}

interface HouseTourModalProps {
  open: boolean;
  onClose: () => void;
}

export default function HouseTourModal({ open, onClose }: HouseTourModalProps) {
  const { rooms, floors, balconies, separateWallPairs, customWalls, customFloors, settings, projectName } =
    useEditorStore();
  const [playing, setPlaying] = useState(true);
  const [restartSeq, setRestartSeq] = useState(0);
  const [progress, setProgress] = useState(0);
  const [currentLabel, setCurrentLabel] = useState("Main Entrance");
  const [recording, setRecording] = useState(false);

  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);

  // Exact duration rule: 20 seconds per floor (1 floor = 20s, 2 floors = 40s, etc.)
  const totalDurationSec = Math.max(1, floors.length) * 20;
  const durationLabel = `${Math.floor(totalDurationSec / 60)}:${String(
    totalDurationSec % 60
  ).padStart(2, "0")}`;

  // Build waypoints starting outside the ACTUAL main door on ANY wall direction,
  // slightly zoomed out, and physically walking up any placed staircase between floors
  const waypoints = useMemo<Waypoint[]>(() => {
    if (!rooms.length) {
      return [
        { label: "Empty Site", pos: [18, 11, 22], look: [0, 2, 0] },
        { label: "Overview", pos: [-18, 13, 20], look: [0, 2, 0] },
      ];
    }

    const sortedFloors = [...floors].sort((a, b) => a.elevationY - b.elevationY);
    const groundFloor = sortedFloors[0] ?? { id: "floor-ground", name: "Ground Floor", level: 0, elevationY: 0 };

    // Prefer ground-floor room that has a door
    const mainRoom =
      rooms.find(
        (r) => (r.floorId ?? "floor-ground") === groundFloor.id && r.doors.length > 0
      ) ??
      rooms.find((r) => r.doors.length > 0) ??
      rooms[0];

    const fl0 = floors.find((f) => f.id === (mainRoom.floorId ?? "floor-ground"));
    const ey0 = fl0?.elevationY ?? 0;
    const { dx, dz, nx, nz } = getDoorGeometry(mainRoom, mainRoom.doors[0]);

    const list: Waypoint[] = [
      {
        label: `Main Door (${mainRoom.doors[0]?.wall ?? "south"} wall)`,
        pos: [dx + nx * 30, ey0 + 11.0, dz + nz * 30],
        look: [dx, ey0 + 4.4, dz],
      },
      {
        label: "Entering Main Door",
        pos: [dx + nx * 8, ey0 + 6.0, dz + nz * 8],
        look: [mainRoom.x + mainRoom.width / 2, ey0 + 3.8, mainRoom.y + mainRoom.height / 2],
      },
    ];

    sortedFloors.forEach((fl, fIdx) => {
      const floorRooms = rooms.filter(
        (r) => (r.floorId ?? "floor-ground") === fl.id
      );
      const ey = fl.elevationY ?? 0;

      // If climbing from a previous floor, physically walk up the actual staircase
      if (fIdx > 0) {
        const prevFl = sortedFloors[fIdx - 1];
        const prevEy = prevFl.elevationY ?? 0;
        const deltaY = ey - prevEy;
        let stairEntry: { x: number; z: number; w: number; d: number; rotDeg: number; name: string } | null = null;
        for (const r of rooms) {
          if ((r.floorId ?? "floor-ground") !== prevFl.id) continue;
          const s = r.furniture.find((f) => f.category === "staircase");
          if (s) {
            stairEntry = {
              x: r.x + s.x + s.width / 2,
              z: r.y + s.y + s.height / 2,
              w: s.width,
              d: s.height,
              rotDeg: s.rotation || 0,
              name: s.name,
            };
            break;
          }
        }
        if (stairEntry) {
          const rad = (-stairEntry.rotDeg * Math.PI) / 180;
          const fwdX = Math.sin(rad);
          const fwdZ = Math.cos(rad);
          const run = Math.max(4, stairEntry.d * 0.48);
          const bx = stairEntry.x - fwdX * run;
          const bz = stairEntry.z - fwdZ * run;
          const tx = stairEntry.x + fwdX * run;
          const tz = stairEntry.z + fwdZ * run;
          const stepFracs = [0, 0.25, 0.5, 0.75, 1];
          stepFracs.forEach((frac) => {
            list.push({
              label: `Walking up ${stairEntry!.name} (${Math.round(frac * 100)}%)`,
              pos: [
                THREE.MathUtils.lerp(bx, tx, frac),
                prevEy + deltaY * frac + 4.9,
                THREE.MathUtils.lerp(bz, tz, frac),
              ],
              look: [
                THREE.MathUtils.lerp(bx, tx, Math.min(1, frac + 0.22)),
                prevEy + deltaY * Math.min(1, frac + 0.22) + 4.4,
                THREE.MathUtils.lerp(bz, tz, Math.min(1, frac + 0.22)),
              ],
            });
          });
        } else if (floorRooms.length > 0) {
          // Graceful transition when user hasn't placed a staircase yet
          const r0 = floorRooms[0];
          list.push({
            label: `Moving to ${fl.name}`,
            pos: [r0.x + r0.width * 0.5, ey + 6.4, r0.y + r0.height * 0.92],
            look: [r0.x + r0.width / 2, ey + 3.2, r0.y + r0.height / 2],
          });
        }
      }

      floorRooms.forEach((r) => {
        const cx = r.x + r.width / 2;
        const cz = r.y + r.height / 2;
        const lbl = `${fl.name} · ${r.name}`;
        list.push(
          {
            label: `${lbl} (Front)`,
            pos: [cx, ey + 6.6, cz + r.height * 0.46],
            look: [cx, ey + 3.0, cz - r.height * 0.35],
          },
          {
            label: `${lbl} (Right)`,
            pos: [cx - r.width * 0.44, ey + 6.6, cz],
            look: [cx + r.width * 0.35, ey + 3.0, cz],
          },
          {
            label: `${lbl} (Back)`,
            pos: [cx, ey + 6.6, cz - r.height * 0.46],
            look: [cx, ey + 3.0, cz + r.height * 0.35],
          },
          {
            label: `${lbl} (Left)`,
            pos: [cx + r.width * 0.44, ey + 6.6, cz],
            look: [cx - r.width * 0.35, ey + 3.0, cz],
          }
        );
      });
    });

    const maxW = Math.max(...rooms.map((r) => r.x + r.width));
    const maxD = Math.max(...rooms.map((r) => r.y + r.height));
    list.push(
      {
        label: "Top View · Floor Plan",
        pos: [maxW / 2, Math.max(36, Math.max(maxW, maxD) * 1.65), maxD / 2 + 0.1],
        look: [maxW / 2, 0, maxD / 2],
      },
      {
        label: "360° Overview",
        pos: [maxW + 32, 30, maxD + 34],
        look: [maxW / 2, 4, maxD / 2],
      }
    );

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

  const stopRecording = () => {
    const rec = recorderRef.current;
    if (rec && rec.state !== "inactive") {
      try {
        rec.requestData();
      } catch {
        // ignore if unsupported in current state
      }
      rec.stop();
    }
    setRecording(false);
  };

  const startDownloadRecording = () => {
    const canvas = glCanvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      alert("Video recording is not supported in this browser. Please try Chrome or Edge.");
      return;
    }

    // Prefer true native MP4 recording (Chrome 126+, Edge, Safari)
    const mp4Candidates = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4;codecs=avc1.42E01E",
      "video/mp4;codecs=avc1",
      "video/mp4",
    ];
    const webmCandidates = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
    ];
    const mp4Mime = mp4Candidates.find((t) => MediaRecorder.isTypeSupported(t));
    const mimeType =
      mp4Mime ||
      webmCandidates.find((t) => MediaRecorder.isTypeSupported(t)) ||
      "video/webm";
    const isRealMp4 = mimeType.startsWith("video/mp4");
    const ext = isRealMp4 ? "mp4" : "webm";

    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 3_000_000,
    });
    const chunks: BlobPart[] = [];

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onerror = () => {
      setRecording(false);
      alert("Recording failed in this browser. Try closing heavy tabs and retry.");
    };
    recorder.onstop = () => {
      if (chunks.length === 0) {
        recorderRef.current = null;
        return;
      }
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safeName = projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "oryn";
      a.href = url;
      a.download = `${safeName}-house-tour.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      recorderRef.current = null;
    };

    recorderRef.current = recorder;
    setRestartSeq((s) => s + 1);
    setPlaying(true);
    setRecording(true);
    // Timeslice of 250ms ensures chunks flush reliably so output is complete & playable
    recorder.start(250);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-[#150c11] text-white">
      {/* Top Preview Bar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 bg-[#170e13] px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Footprints size={14} className="shrink-0 text-[#f8be38]" />
          <span className="truncate font-serif text-sm font-medium sm:text-base">
            ORYN <span className="text-[#f8be38]">House Tour</span>
          </span>
          <span className="hidden rounded-full bg-[#860239]/60 px-2.5 py-0.5 text-[10px] text-[#DCEBFA] sm:inline">
            {currentLabel}
          </span>
          <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-[#f8be38]">
            {durationLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            stopRecording();
            onClose();
          }}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-1 text-[11px] text-white/80 hover:border-[#f8be38] hover:text-[#f8be38]"
        >
          <X size={13} /> Exit
        </button>
      </div>

      {/* Real 3D Walkthrough Canvas */}
      <div className="relative min-h-0 flex-1">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ fov: 64, near: 0.1, far: 400, position: [34, 15, 44] }}
          gl={{ preserveDrawingBuffer: true, antialias: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            glCanvasRef.current = gl.domElement;
          }}
        >
          <color attach="background" args={["#231a1f"]} />
          <fog attach="fog" args={["#231a1f", 42, 130]} />
          <hemisphereLight args={["#DCEBFA", "#443c40", 0.78]} />
          <ambientLight intensity={0.48} />
          <directionalLight
            position={[24, 34, 20]}
            intensity={1.55}
            color="#fff4e0"
            castShadow
            shadow-mapSize={[1024, 1024]}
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

          {customFloors.map((cf) => {
            const fl = floors.find((f) => f.id === (cf.floorId ?? "floor-ground"));
            const thick = Math.max(0.12, cf.thickness || 0.35);
            return (
              <mesh
                key={cf.id}
                position={[
                  cf.x + cf.width / 2,
                  (fl?.elevationY ?? 0) - thick / 2 + 0.01,
                  cf.y + cf.height / 2,
                ]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[cf.width, thick, cf.height]} />
                <meshStandardMaterial color={cf.color} roughness={0.68} />
              </mesh>
            );
          })}

          {customWalls.map((w) => {
            const dx = w.x2 - w.x1;
            const dz = w.y2 - w.y1;
            const len = Math.hypot(dx, dz);
            if (len < 0.05) return null;
            const fl = floors.find((f) => f.id === (w.floorId ?? "floor-ground"));
            const ey = fl?.elevationY ?? 0;
            return (
              <mesh
                key={w.id}
                position={[(w.x1 + w.x2) / 2, ey + w.height / 2, (w.y1 + w.y2) / 2]}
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
            totalDurationSec={totalDurationSec}
            playing={playing}
            restartSeq={restartSeq}
            onLabelChange={setCurrentLabel}
            onProgress={setProgress}
            onFinished={() => {
              setPlaying(false);
              if (recorderRef.current && recorderRef.current.state === "recording") {
                stopRecording();
              }
            }}
            onUserInteract={() => setPlaying(false)}
          />
        </Canvas>

        {/* Progress Bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/10">
          <div
            className="h-full bg-[#f8be38] transition-[width] duration-100"
            style={{ width: `${Math.min(100, progress * 100)}%` }}
          />
        </div>

        {/* Bottom Tour Controls + Download Video */}
        <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#170e13]/92 px-3 py-1.5 shadow-2xl backdrop-blur-md">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#f8be38] px-3.5 py-1.5 text-[11px] font-semibold text-[#21151B] hover:bg-[#ffcf5d]"
          >
            {playing ? <Pause size={12} /> : <Play size={12} />}
            {playing ? "Pause" : "Resume"}
          </button>
          <button
            type="button"
            onClick={() => {
              setRestartSeq((s) => s + 1);
              setPlaying(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-white/85 hover:border-[#f8be38] hover:text-[#f8be38]"
          >
            <RotateCcw size={12} /> Restart
          </button>
          <button
            type="button"
            onClick={recording ? stopRecording : startDownloadRecording}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-medium transition ${
              recording
                ? "border-red-400/60 bg-red-500/20 text-red-200"
                : "border-[#67b3ff]/50 bg-[#67b3ff]/12 text-[#DCEBFA] hover:border-[#f8be38] hover:text-[#f8be38]"
            }`}
          >
            {recording ? <Square size={11} /> : <Download size={12} />}
            {recording ? "Stop & Save" : "Download Video"}
          </button>
        </div>
      </div>
    </div>
  );
}
