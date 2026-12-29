import { useEffect, useMemo, useRef, useState } from "react";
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
  Move3D,
  RotateCw,
  Maximize2,
  Focus,
  Scan,
  Crosshair,
  Lock,
  Unlock,
} from "lucide-react";
import type { CameraPreset, LightingPreset, WallSide } from "../types/design.types";
import { getDragPayload } from "../utils/dragPayload";
import { RoofMesh3D } from "./RoofMesh3D";

interface Scene3DProps {
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
}

function CameraController({
  center,
  size,
  gizmoDragging,
  cameraRefOut,
}: {
  center: [number, number, number];
  size: number;
  gizmoDragging: boolean;
  cameraRefOut: React.MutableRefObject<THREE.Camera | null>;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const cameraPreset = useEditorStore((s) => s.cameraPreset);
  const cameraLocked = useEditorStore((s) => s.cameraLocked);
  const resetTrigger = useEditorStore((s) => s.cameraResetTrigger);
  const fitRoomTrigger = useEditorStore((s) => s.fitRoomTrigger);
  const zoomSelectedTrigger = useEditorStore((s) => s.zoomSelectedTrigger);
  const zoom3DCommand = useEditorStore((s) => s.zoom3DCommand);
  const selectedElementId = useEditorStore((s) => s.selectedElementId);
  const rooms = useEditorStore((s) => s.rooms);
  const keysRef = useRef<Record<string, boolean>>({});
  const centerRef = useRef(center);
  const sizeRef = useRef(size);

  useEffect(() => {
    centerRef.current = center;
    sizeRef.current = size;
  }, [center, size]);

  useEffect(() => {
    cameraRefOut.current = camera;
  }, [camera, cameraRefOut]);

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

  // Only reposition camera on initial mount OR explicit user preset/reset/fit actions.
  // Never snap camera when selecting, placing, moving, or editing objects/properties.
  useEffect(() => {
    const [cx, , cz] = centerRef.current;
    const dist = Math.max(18, sizeRef.current * 1.45);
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
      camera.position.set(cx, 5.4, cz + Math.max(4, sizeRef.current * 0.28));
      controls?.target.set(cx, 4.8, cz - 4);
    } else {
      camera.position.set(cx + dist * 0.72, dist * 0.62, cz + dist * 0.72);
      controls?.target.set(cx, 2.5, cz);
    }
    controls?.update();
  }, [cameraPreset, resetTrigger, fitRoomTrigger, camera]);

  // Zoom to selected furniture/room (ignored when camera view is locked)
  useEffect(() => {
    if (!zoomSelectedTrigger || !selectedElementId || cameraLocked) return;
    const controls = controlsRef.current;
    for (const r of rooms) {
      const f = r.furniture.find((item) => item.id === selectedElementId);
      if (f) {
        const tx = r.x + f.x + f.width / 2;
        const tz = r.y + f.y + f.height / 2;
        const ty = f.z + f.elevationHeight / 2;
        const d = Math.max(6, Math.max(f.width, f.height, f.elevationHeight) * 2.2);
        camera.position.set(tx + d, ty + d * 0.7, tz + d);
        controls?.target.set(tx, ty, tz);
        controls?.update();
        return;
      }
      if (r.id === selectedElementId) {
        const tx = r.x + r.width / 2;
        const tz = r.y + r.height / 2;
        const d = Math.max(16, Math.max(r.width, r.height) * 1.25);
        camera.position.set(tx + d * 0.75, d * 0.65, tz + d * 0.75);
        controls?.target.set(tx, 2, tz);
        controls?.update();
        return;
      }
    }
  }, [zoomSelectedTrigger]);

  // Smooth 3D Zoom In / Zoom Out preserving camera orientation and object positions
  useEffect(() => {
    if (!zoom3DCommand || !controlsRef.current || cameraLocked) return;
    const controls = controlsRef.current;
    const offset = new THREE.Vector3().subVectors(camera.position, controls.target);
    const currentDist = offset.length();
    const factor = zoom3DCommand.dir === 1 ? 0.8 : 1.25;
    const nextDist = Math.max(3, Math.min(120, currentDist * factor));
    offset.setLength(nextDist);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }, [zoom3DCommand, camera]);

  // First-person WASD walkthrough movement (disabled when camera view is locked)
  useFrame((_, delta) => {
    if (cameraPreset !== "walkthrough" || cameraLocked) return;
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
      enabled={!gizmoDragging && !cameraLocked}
      enableDamping
      dampingFactor={0.07}
      maxPolarAngle={cameraPreset === "walkthrough" ? Math.PI * 0.75 : Math.PI * 0.495}
      minDistance={2}
      maxDistance={120}
    />
  );
}

export function Scene3D({ canvasRef }: Scene3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.Camera | null>(null);
  const [gizmoDragging, setGizmoDragging] = useState(false);
  const [directDrag, setDirectDrag] = useState<
    | { kind: "furniture"; roomId: string; id: string; offsetX: number; offsetZ: number }
    | { kind: "room"; id: string; offsetX: number; offsetZ: number }
    | null
  >(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const {
    rooms,
    theme,
    floors,
    activeFloorId,
    showAllFloors3D,
    setShowAllFloors3D,
    balconies,
    room: activeRoom,
    customWalls,
    customFloors,
    selectedElementId,
    selectedElementIds,
    editingObjectId3D,
    transformMode,
    setTransformMode,
    setEditingObjectId3D,
    setSelectedElement,
    updateFurniture,
    updateRoom,
    moveRoomBy,
    checkForAdjacentWalls,
    separateWallPairs,
    addFurniture,
    addDoor,
    addWindow,
    settings,
    cameraPreset,
    cameraLocked,
    toggleCameraLocked,
    setCameraPreset,
    triggerCameraReset,
    recenterBuilding,
    triggerFitRoom,
    triggerZoomSelected,
    setLightingPreset,
    updateSettings,
  } = useEditorStore();

  // Direct pointer drag of furniture or entire room across the ground plane in 3D
  useEffect(() => {
    if (!directDrag) return;
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const raycaster = new THREE.Raycaster();
    const hit = new THREE.Vector3();

    const handleMove = (e: PointerEvent) => {
      if (!containerRef.current || !cameraRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), cameraRef.current);
      if (!raycaster.ray.intersectPlane(plane, hit)) return;

      const state = useEditorStore.getState();
      if (directDrag.kind === "furniture") {
        const room = state.rooms.find((r) => r.id === directDrag.roomId);
        const item = room?.furniture.find((f) => f.id === directDrag.id);
        if (!room || !item || item.locked) return;
        const cx = hit.x - directDrag.offsetX;
        const cz = hit.z - directDrag.offsetZ;
        const nextX = Number((cx - room.x - item.width / 2).toFixed(2));
        const nextY = Number((cz - room.y - item.height / 2).toFixed(2));
        // Vehicles, outdoor stairs, outdoor condensers & items over a balcony may move freely outside room bounds
        const itemWorldCx = hit.x - directDrag.offsetX;
        const itemWorldCz = hit.z - directDrag.offsetZ;
        const roomFloorId = room.floorId ?? "floor-ground";
        const isOverBalcony = state.balconies.some(
          (b) =>
            (b.floorId ?? "floor-ground") === roomFloorId &&
            itemWorldCx >= b.x - 0.5 &&
            itemWorldCx <= b.x + b.width + 0.5 &&
            itemWorldCz >= b.y - 0.5 &&
            itemWorldCz <= b.y + b.depth + 0.5
        );
        const allowOutside =
          isOverBalcony ||
          item.category === "parking" ||
          item.placement === "outdoor" ||
          item.shape === "ac-outdoor";
        const clampedX = allowOutside
          ? nextX
          : Math.max(0.1, Math.min(room.width - item.width - 0.1, nextX));
        const clampedY = allowOutside
          ? nextY
          : Math.max(0.1, Math.min(room.height - item.height - 0.1, nextY));
        state.updateFurniture(
          item.id,
          { x: clampedX, y: clampedY },
          { skipHistory: true }
        );
      } else {
        const room = state.rooms.find((r) => r.id === directDrag.id);
        if (!room) return;
        const nextX = Number((hit.x - directDrag.offsetX).toFixed(2));
        const nextY = Number((hit.z - directDrag.offsetZ).toFixed(2));
        state.moveRoomBy(room.id, nextX - room.x, nextY - room.y);
      }
    };

    const handleUp = () => {
      if (directDrag?.kind === "room") {
        checkForAdjacentWalls(directDrag.id);
      }
      setDirectDrag(null);
    };
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [directDrag, checkForAdjacentWalls]);

  // Keyboard shortcuts: G/R/S for gizmos, Arrow keys to nudge selected object or room
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "g") {
        setTransformMode("translate");
        return;
      }
      if (k === "r") {
        setTransformMode("rotate");
        return;
      }
      if (k === "s") {
        setTransformMode("scale");
        return;
      }
      if (k === "escape") {
        setEditingObjectId3D(null);
        return;
      }

      // Arrow-key movement when NOT in walkthrough camera mode
      if (
        cameraPreset !== "walkthrough" &&
        selectedElementId &&
        ["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 0.25 : 0.75;
        const dx = k === "arrowleft" ? -step : k === "arrowright" ? step : 0;
        const dy = k === "arrowup" ? -step : k === "arrowdown" ? step : 0;

        const state = useEditorStore.getState();
        // Check if a furniture item is selected
        for (const r of state.rooms) {
          const furn = r.furniture.find((f) => f.id === selectedElementId);
          if (furn && !furn.locked) {
            updateFurniture(furn.id, {
              x: Number(
                Math.max(0.1, Math.min(r.width - furn.width - 0.1, furn.x + dx)).toFixed(2)
              ),
              y: Number(
                Math.max(0.1, Math.min(r.height - furn.height - 0.1, furn.y + dy)).toFixed(2)
              ),
            });
            return;
          }
        }
        // Otherwise if a room is selected, move the entire building / room
        const selRoom = state.rooms.find((r) => r.id === selectedElementId);
        if (selRoom) {
          moveRoomBy(selRoom.id, dx, dy);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    cameraPreset,
    selectedElementId,
    setTransformMode,
    setEditingObjectId3D,
    updateFurniture,
    moveRoomBy,
  ]);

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

  // Raycast HTML5 drop point onto the ground plane (y = 0)
  const handleDrop3D = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const payload = getDragPayload(e);
    if (!payload || !activeRoom) return;

    let dropX = activeRoom.x + activeRoom.width / 2;
    let dropZ = activeRoom.y + activeRoom.height / 2;

    if (cameraRef.current && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), cameraRef.current);
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(plane, hit)) {
        dropX = hit.x;
        dropZ = hit.z;
      }
    }

    if (payload.kind === "furniture") {
      const item = payload.item;
      const localX = Math.max(
        0.2,
        Math.min(activeRoom.width - item.width - 0.2, dropX - activeRoom.x - item.width / 2)
      );
      const localY = Math.max(
        0.2,
        Math.min(activeRoom.height - item.depth - 0.2, dropZ - activeRoom.y - item.depth / 2)
      );
      addFurniture({
        assetKey: item.assetKey,
        name: item.name,
        category: item.category,
        x: Number(localX.toFixed(2)),
        y: Number(localY.toFixed(2)),
        z: item.shape === "chandelier" ? activeRoom.ceilingHeight - item.height - 0.5 : 0,
        width: item.width,
        height: item.depth,
        elevationHeight: item.height,
        rotation: 0,
        color: item.defaultColor,
        materialId: item.defaultMaterialId,
        roughness: item.roughness,
        metalness: item.metalness,
        shape: item.shape,
        modelUrl: item.modelUrl,
      });
    } else if (payload.kind === "material") {
      const m = payload.material;
      const isFurnSelected =
        selectedElementId && activeRoom.furniture.some((f) => f.id === selectedElementId);
      if (isFurnSelected && selectedElementId) {
        updateFurniture(selectedElementId, {
          materialId: m.id,
          color: m.color,
          roughness: m.roughness,
          metalness: m.metalness,
        });
      } else {
        updateRoom({ floorMaterialId: m.id, floorColor: m.color }, activeRoom.id);
      }
    } else if (payload.kind === "opening") {
      const lx = dropX - activeRoom.x;
      const lz = dropZ - activeRoom.y;
      const dists: { wall: WallSide; d: number; off: number }[] = [
        { wall: "north", d: Math.abs(lz), off: lx },
        { wall: "south", d: Math.abs(activeRoom.height - lz), off: lx },
        { wall: "west", d: Math.abs(lx), off: lz },
        { wall: "east", d: Math.abs(activeRoom.width - lx), off: lz },
      ];
      dists.sort((a, b) => a.d - b.d);
      const nearest = dists[0];
      const maxLen =
        nearest.wall === "north" || nearest.wall === "south"
          ? activeRoom.width
          : activeRoom.height;
      const clampedOffset = Math.max(
        0,
        Math.min(maxLen - payload.width, Number((nearest.off - payload.width / 2).toFixed(2)))
      );
      if (payload.openingType === "door") {
        addDoor({
          wall: nearest.wall,
          width: payload.width,
          offset: clampedOffset,
          swing: "inward",
        });
      } else {
        addWindow({
          wall: nearest.wall,
          width: payload.width,
          offset: clampedOffset,
        });
      }
    }
  };

  const roofBounds = useMemo(() => {
    const relevant = rooms.filter(
      (r) => showAllFloors3D || (r.floorId ?? "floor-ground") === activeFloorId
    );
    if (!relevant.length) return null;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    let maxTopY = 0;
    relevant.forEach((r) => {
      const fl = floors.find((f) => f.id === (r.floorId ?? "floor-ground"));
      const top = (fl?.elevationY ?? 0) + (r.ceilingHeight || 10);
      minX = Math.min(minX, r.x);
      maxX = Math.max(maxX, r.x + r.width);
      minZ = Math.min(minZ, r.y);
      maxZ = Math.max(maxZ, r.y + r.height);
      maxTopY = Math.max(maxTopY, top);
    });
    return { minX, maxX, minZ, maxZ, baseY: maxTopY };
  }, [rooms, floors, activeFloorId, showAllFloors3D]);

  const bgColor =
    theme === "light"
      ? "#ECE8E2"
      : settings.lightingPreset === "night"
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
    <div
      ref={containerRef}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop3D}
      className={`relative h-full w-full select-none bg-[#21151B] transition ${
        isDragOver ? "ring-2 ring-inset ring-[#f8be38]" : ""
      }`}
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ fov: 46, near: 0.1, far: 300, position: [22, 18, 22] }}
        gl={{ preserveDrawingBuffer: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          if (canvasRef && "current" in canvasRef) {
            (canvasRef as React.MutableRefObject<HTMLCanvasElement | null>).current =
              gl.domElement;
          }
        }}
        onPointerMissed={() => {
          setSelectedElement(null);
          setEditingObjectId3D(null);
        }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[bgColor, 48, 120]} />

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
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-30}
          shadow-camera-right={30}
          shadow-camera-top={30}
          shadow-camera-bottom={-30}
          shadow-bias={-0.0005}
        />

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

        <Grid
          position={[bounds.center[0], -0.22, bounds.center[2]]}
          args={[120, 120]}
          cellSize={2}
          cellThickness={theme === "light" ? 0.65 : 0.5}
          cellColor={theme === "light" ? "#9c9096" : "#5a4c53"}
          sectionSize={10}
          sectionThickness={theme === "light" ? 1.2 : 1}
          sectionColor={theme === "light" ? "#63535b" : "#7a6670"}
          fadeDistance={85}
          infiniteGrid
        />

        <ContactShadows
          position={[bounds.center[0], -0.19, bounds.center[2]]}
          opacity={0.4}
          scale={60}
          blur={2}
          far={12}
        />

        {settings.layers.rooms &&
          rooms
            .filter(
              (r) =>
                showAllFloors3D ||
                (r.floorId ?? "floor-ground") === activeFloorId
            )
            .map((room) => {
              const floorObj = floors.find(
                (f) => f.id === (room.floorId ?? "floor-ground")
              );
              const elevationY = floorObj?.elevationY ?? 0;
              return (
                <RoomMesh3D
                  key={room.id}
                  room={room}
                  elevationY={elevationY}
                  allRooms={rooms.filter(
                    (other) =>
                      (other.floorId ?? "floor-ground") ===
                      (room.floorId ?? "floor-ground")
                  )}
                  separateWallPairs={separateWallPairs}
                  selectedElementIds={selectedElementIds}
                  editingObjectId3D={editingObjectId3D}
                  transformMode={transformMode}
                  onSelect={setSelectedElement}
                  onDoubleClickFurniture={(id) => {
                    setSelectedElement(id);
                    setEditingObjectId3D(id);
                  }}
                  onStartFurnitureDrag={(roomId, furnitureId, offsetX, offsetZ) =>
                    setDirectDrag({ kind: "furniture", roomId, id: furnitureId, offsetX, offsetZ })
                  }
                  onStartRoomDrag={(roomId, offsetX, offsetZ) =>
                    setDirectDrag({ kind: "room", id: roomId, offsetX, offsetZ })
                  }
                  onCommitFurnitureTransform={(id, updates) =>
                    updateFurniture(id, updates as never)
                  }
                  onDraggingChange={setGizmoDragging}
                  showCeiling={settings.showCeiling}
                  showOpenings={settings.layers.openings}
                  showFurniture={settings.layers.furniture}
                  showWalls={settings.layers.walls}
                  textureScale={settings.textureScale}
                  textureRotation={settings.textureRotation}
                />
              );
            })}

        {/* Balconies with Slab & Glass/Metal Railings */}
        {balconies
          .filter((b) => showAllFloors3D || b.floorId === activeFloorId)
          .map((b) => {
            const fl = floors.find((f) => f.id === b.floorId);
            const ey = fl?.elevationY ?? 0;
            const rh = b.railingHeight || 3.4;
            const isSel = selectedElementIds.includes(b.id);
            const railCol = isSel ? "#f8be38" : b.railingColor || "#3D3236";
            return (
              <group
                key={b.id}
                position={[b.x + b.width / 2, ey, b.y + b.depth / 2]}
                rotation={[0, -(b.rotation * Math.PI) / 180, 0]}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedElement(b.id, e.shiftKey);
                }}
              >
                <mesh position={[0, -0.1, 0]} castShadow receiveShadow>
                  <boxGeometry args={[b.width, 0.24, b.depth]} />
                  <meshStandardMaterial color={b.floorColor} roughness={0.65} />
                </mesh>
                <mesh position={[0, rh, b.depth / 2 - 0.06]} castShadow>
                  <boxGeometry args={[b.width, 0.14, 0.14]} />
                  <meshStandardMaterial color={railCol} metalness={0.5} roughness={0.35} />
                </mesh>
                <mesh position={[0, rh / 2, b.depth / 2 - 0.06]}>
                  <boxGeometry args={[b.width - 0.2, rh - 0.14, 0.06]} />
                  <meshPhysicalMaterial color="#BFD8EF" transparent opacity={0.32} roughness={0.08} />
                </mesh>
                <mesh position={[-b.width / 2 + 0.06, rh, 0]} castShadow>
                  <boxGeometry args={[0.14, 0.14, b.depth]} />
                  <meshStandardMaterial color={railCol} metalness={0.5} roughness={0.35} />
                </mesh>
                <mesh position={[b.width / 2 - 0.06, rh, 0]} castShadow>
                  <boxGeometry args={[0.14, 0.14, b.depth]} />
                  <meshStandardMaterial color={railCol} metalness={0.5} roughness={0.35} />
                </mesh>
                {[
                  [-b.width / 2 + 0.08, b.depth / 2 - 0.08],
                  [b.width / 2 - 0.08, b.depth / 2 - 0.08],
                  [-b.width / 2 + 0.08, -b.depth / 2 + 0.08],
                  [b.width / 2 - 0.08, -b.depth / 2 + 0.08],
                ].map(([px, pz], idx) => (
                  <mesh key={idx} position={[px, rh / 2, pz]} castShadow>
                    <boxGeometry args={[0.16, rh, 0.16]} />
                    <meshStandardMaterial color={railCol} metalness={0.5} roughness={0.35} />
                  </mesh>
                ))}
              </group>
            );
          })}

        {/* Architectural Roof Styles */}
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

        {/* Drawable Custom Floor Slabs */}
        {customFloors
          .filter(
            (cf) =>
              showAllFloors3D || (cf.floorId ?? "floor-ground") === activeFloorId
          )
          .map((cf) => {
            const fl = floors.find((f) => f.id === (cf.floorId ?? "floor-ground"));
            const ey = fl?.elevationY ?? 0;
            const thick = Math.max(0.12, cf.thickness || 0.35);
            const isSel = selectedElementIds.includes(cf.id);
            return (
              <mesh
                key={cf.id}
                position={[
                  cf.x + cf.width / 2,
                  ey - thick / 2 + 0.01,
                  cf.y + cf.height / 2,
                ]}
                castShadow
                receiveShadow
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedElement(cf.id, e.shiftKey);
                }}
              >
                <boxGeometry args={[cf.width, thick, cf.height]} />
                <meshStandardMaterial
                  color={isSel ? "#f8be38" : cf.color}
                  roughness={0.68}
                  metalness={0.04}
                />
              </mesh>
            );
          })}

        {settings.layers.walls &&
          customWalls
            .filter(
              (wall) =>
                showAllFloors3D ||
                (wall.floorId ?? "floor-ground") === activeFloorId
            )
            .map((wall) => {
              const dx = wall.x2 - wall.x1;
              const dz = wall.y2 - wall.y1;
              const len = Math.sqrt(dx * dx + dz * dz);
              if (len < 0.05) return null;
              const angle = Math.atan2(dz, dx);
              const thick = Math.max(0.25, wall.thickness / 12);
              const fl = floors.find(
                (f) => f.id === (wall.floorId ?? "floor-ground")
              );
              const ey = fl?.elevationY ?? 0;
              const isSel = selectedElementIds.includes(wall.id);
              const wallCol = isSel ? "#f8be38" : wall.color;

              const openings = [...(wall.openings ?? [])]
                .filter((o) => o.width > 0.2)
                .map((o) => ({
                  ...o,
                  start: Math.max(0, Math.min(len - 0.1, o.offset)),
                  end: Math.max(0.1, Math.min(len, o.offset + o.width)),
                }))
                .sort((a, b) => a.start - b.start);

              if (!openings.length) {
                return (
                  <mesh
                    key={wall.id}
                    position={[(wall.x1 + wall.x2) / 2, ey + wall.height / 2, (wall.y1 + wall.y2) / 2]}
                    rotation={[0, -angle, 0]}
                    castShadow
                    receiveShadow
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedElement(wall.id);
                    }}
                  >
                    <boxGeometry args={[len, wall.height, thick]} />
                    <meshStandardMaterial color={wallCol} roughness={0.8} />
                  </mesh>
                );
              }

              // Build wall segments with real door & window cutouts
              const segments: React.ReactNode[] = [];
              let cursor = 0;
              openings.forEach((op, idx) => {
                if (op.start > cursor + 0.05) {
                  const segLen = op.start - cursor;
                  segments.push(
                    <mesh
                      key={`seg-${idx}`}
                      position={[cursor + segLen / 2, wall.height / 2, 0]}
                      castShadow
                      receiveShadow
                    >
                      <boxGeometry args={[segLen, wall.height, thick]} />
                      <meshStandardMaterial color={wallCol} roughness={0.8} />
                    </mesh>
                  );
                }
                const opLen = Math.max(0.2, op.end - op.start);
                const opCenter = op.start + opLen / 2;
                const opH = Math.min(wall.height - 0.2, op.height || (op.type === "door" ? 7 : 4.5));
                const sill = op.type === "door" ? 0 : Math.max(0, op.sillHeight ?? 2.8);
                const headerH = Math.max(0, wall.height - (sill + opH));

                if (sill > 0.05) {
                  segments.push(
                    <mesh
                      key={`sill-${idx}`}
                      position={[opCenter, sill / 2, 0]}
                      castShadow
                      receiveShadow
                    >
                      <boxGeometry args={[opLen, sill, thick]} />
                      <meshStandardMaterial color={wallCol} roughness={0.8} />
                    </mesh>
                  );
                }
                if (headerH > 0.05) {
                  segments.push(
                    <mesh
                      key={`hdr-${idx}`}
                      position={[opCenter, sill + opH + headerH / 2, 0]}
                      castShadow
                      receiveShadow
                    >
                      <boxGeometry args={[opLen, headerH, thick]} />
                      <meshStandardMaterial color={wallCol} roughness={0.8} />
                    </mesh>
                  );
                }
                if (op.type === "door") {
                  segments.push(
                    <group key={`door-${idx}`} position={[opCenter, 0, 0]}>
                      <mesh position={[0, opH / 2, thick * 0.15]} castShadow>
                        <boxGeometry args={[opLen - 0.12, opH - 0.06, 0.14]} />
                        <meshStandardMaterial color={op.frameColor || "#5C4233"} roughness={0.55} />
                      </mesh>
                      <mesh position={[opLen * 0.34, opH * 0.48, thick * 0.28]}>
                        <sphereGeometry args={[0.09, 10, 10]} />
                        <meshStandardMaterial color="#f8be38" metalness={0.9} roughness={0.2} />
                      </mesh>
                    </group>
                  );
                } else {
                  segments.push(
                    <group key={`win-${idx}`} position={[opCenter, sill, 0]}>
                      <mesh position={[0, opH / 2, 0]}>
                        <boxGeometry args={[opLen - 0.1, opH - 0.1, 0.08]} />
                        <meshPhysicalMaterial
                          color="#BFD8EF"
                          transparent
                          opacity={0.42}
                          roughness={0.08}
                          metalness={0.1}
                        />
                      </mesh>
                      <mesh position={[0, 0.06, 0]}>
                        <boxGeometry args={[opLen, 0.12, thick + 0.06]} />
                        <meshStandardMaterial color={op.frameColor || "#3D3236"} roughness={0.45} />
                      </mesh>
                      <mesh position={[0, opH - 0.06, 0]}>
                        <boxGeometry args={[opLen, 0.12, thick + 0.06]} />
                        <meshStandardMaterial color={op.frameColor || "#3D3236"} roughness={0.45} />
                      </mesh>
                    </group>
                  );
                }
                cursor = Math.max(cursor, op.end);
              });
              if (cursor < len - 0.05) {
                const segLen = len - cursor;
                segments.push(
                  <mesh
                    key="seg-end"
                    position={[cursor + segLen / 2, wall.height / 2, 0]}
                    castShadow
                    receiveShadow
                  >
                    <boxGeometry args={[segLen, wall.height, thick]} />
                    <meshStandardMaterial color={wallCol} roughness={0.8} />
                  </mesh>
                );
              }

              return (
                <group
                  key={wall.id}
                  position={[wall.x1, ey, wall.y1]}
                  rotation={[0, -angle, 0]}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedElement(wall.id);
                  }}
                >
                  {segments}
                </group>
              );
            })}

        <CameraController
          center={bounds.center}
          size={bounds.size}
          gizmoDragging={gizmoDragging || directDrag !== null}
          cameraRefOut={cameraRef}
        />
      </Canvas>

      {/* Top-Left HUD */}
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-md border border-white/10 bg-[#21151B]/85 px-2.5 py-1.5 backdrop-blur-md">
        <Box size={13} className="text-[#f8be38]" />
        <span className="text-[10px] font-medium tracking-wider text-white/85 uppercase">
          3D Live Engine
        </span>
        {cameraLocked ? (
          <span className="flex items-center gap-1 rounded bg-[#f8be38]/20 px-1.5 py-0.5 text-[9px] font-medium text-[#f8be38]">
            <Lock size={9} /> View Locked
          </span>
        ) : editingObjectId3D ? (
          <span className="rounded bg-[#67b3ff]/20 px-1.5 py-0.5 text-[9px] text-[#67b3ff]">
            Gizmo Active (Esc)
          </span>
        ) : cameraPreset === "walkthrough" ? (
          <span className="rounded bg-[#860239] px-1.5 py-0.5 text-[9px] text-[#DCEBFA]">
            WASD / Arrows
          </span>
        ) : null}
      </div>

      {/* Gizmo Transform Bar (when object editing is active in 3D) */}
      {editingObjectId3D && (
        <div className="absolute top-12 left-3 flex items-center gap-1 rounded-lg border border-[#67b3ff]/40 bg-[#180f14]/92 p-1 shadow-xl backdrop-blur-md">
          {(
            [
              { id: "translate", label: "Move", icon: Move3D, key: "G" },
              { id: "rotate", label: "Rotate", icon: RotateCw, key: "R" },
              { id: "scale", label: "Scale", icon: Maximize2, key: "S" },
            ] as const
          ).map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setTransformMode(m.id)}
                title={`${m.label} (${m.key})`}
                className={`flex items-center gap-1 rounded px-2 py-1 text-[10px] font-medium transition ${
                  transformMode === m.id
                    ? "bg-[#67b3ff] text-[#21151B]"
                    : "text-white/70 hover:bg-white/10"
                }`}
              >
                <Icon size={12} />
                <span>{m.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setEditingObjectId3D(null)}
            className="ml-1 rounded px-2 py-1 text-[10px] text-[#f8be38] hover:bg-white/10"
          >
            Done
          </button>
        </div>
      )}

      {/* Drop Hint Overlay */}
      {isDragOver && (
        <div className="pointer-events-none absolute inset-4 flex items-center justify-center rounded-xl border-2 border-dashed border-[#f8be38] bg-[#f8be38]/10">
          <span className="rounded-lg bg-[#21151B]/90 px-4 py-2 text-xs font-semibold text-[#f8be38]">
            Drop to place in 3D scene
          </span>
        </div>
      )}

      {/* Camera Preset & Navigation Bar */}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-lg border border-white/15 bg-[#21151B]/90 p-1 shadow-xl backdrop-blur-md">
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
          onClick={triggerZoomSelected}
          title="Zoom to Selected Object"
          className="rounded p-1 text-white/60 transition hover:bg-white/10 hover:text-[#67b3ff]"
        >
          <Focus size={13} />
        </button>
        <button
          type="button"
          onClick={triggerFitRoom}
          title="Zoom to Fit Room"
          className="rounded p-1 text-white/60 transition hover:bg-white/10 hover:text-[#BFD8EF]"
        >
          <Scan size={13} />
        </button>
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
        </button>
        {floors.length > 1 && (
          <button
            type="button"
            onClick={() => setShowAllFloors3D(!showAllFloors3D)}
            title="Toggle All Floors / Active Floor"
            className={`rounded px-2 py-1 text-[10px] font-medium transition ${
              showAllFloors3D
                ? "bg-[#67b3ff]/20 text-[#67b3ff]"
                : "text-white/65 hover:bg-white/10"
            }`}
          >
            {showAllFloors3D ? "All Floors" : "This Floor"}
          </button>
        )}
        <button
          type="button"
          onClick={recenterBuilding}
          title="Re-center Building on Grid"
          aria-label="Re-center Building"
          className="rounded p-1 text-[#f8be38] transition hover:bg-[#f8be38]/15"
        >
          <Crosshair size={13} />
        </button>
        <button
          type="button"
          onClick={toggleCameraLocked}
          title={cameraLocked ? "Unlock Camera View" : "Lock Camera View"}
          aria-label={cameraLocked ? "Unlock Camera View" : "Lock Camera View"}
          className={`flex items-center gap-1 rounded px-1.5 py-1 text-[10px] font-medium transition ${
            cameraLocked
              ? "bg-[#f8be38] text-[#21151B]"
              : "text-white/60 hover:bg-white/10 hover:text-[#f8be38]"
          }`}
        >
          {cameraLocked ? <Lock size={12} /> : <Unlock size={12} />}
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
      <div className="absolute top-3 right-3 flex items-center gap-1 rounded-lg border border-white/12 bg-[#21151B]/85 p-1 backdrop-blur-md">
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
    </div>
  );
}

export default Scene3D;
