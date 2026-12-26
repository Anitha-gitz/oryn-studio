import { memo, useMemo } from "react";
import type { Room, WallSide } from "../types/design.types";
import { getMaterialById } from "../data/materialLibrary";
import { getProceduralTexture } from "../utils/textures";
import { FurnitureModel3D } from "./FurnitureModel3D";

interface RoomMesh3DProps {
  room: Room;
  elevationY?: number;
  allRooms?: Room[];
  separateWallPairs?: string[];
  selectedElementIds: string[];
  editingObjectId3D?: string | null;
  transformMode?: "translate" | "rotate" | "scale";
  onSelect: (id: string, additive?: boolean) => void;
  onDoubleClickFurniture?: (id: string) => void;
  onStartFurnitureDrag?: (
    roomId: string,
    furnitureId: string,
    offsetX: number,
    offsetZ: number
  ) => void;
  onStartRoomDrag?: (roomId: string, offsetX: number, offsetZ: number) => void;
  onCommitFurnitureTransform?: (id: string, updates: Record<string, unknown>) => void;
  onDraggingChange?: (dragging: boolean) => void;
  showCeiling: boolean;
  showOpenings: boolean;
  showFurniture: boolean;
  showWalls: boolean;
  textureScale: number;
  textureRotation: number;
}

interface WallPiece {
  key: string;
  pos: [number, number, number];
  size: [number, number, number];
}

export const RoomMesh3D = memo(function RoomMesh3D({
  room,
  elevationY = 0,
  allRooms = [],
  separateWallPairs = [],
  selectedElementIds,
  editingObjectId3D = null,
  transformMode = "translate",
  onSelect,
  onDoubleClickFurniture,
  onStartFurnitureDrag,
  onStartRoomDrag,
  onCommitFurnitureTransform,
  onDraggingChange,
  showCeiling,
  showOpenings,
  showFurniture,
  showWalls,
  textureScale,
  textureRotation,
}: RoomMesh3DProps) {
  const floorMat = getMaterialById(room.floorMaterialId);
  const wallMat = getMaterialById(room.wallMaterialId);

  const floorTexture = useMemo(
    () =>
      getProceduralTexture(floorMat, room.floorColor, textureScale, textureRotation),
    [floorMat, room.floorColor, textureScale, textureRotation]
  );

  const wallTexture = useMemo(
    () =>
      getProceduralTexture(wallMat, room.wallColor, textureScale, textureRotation),
    [wallMat, room.wallColor, textureScale, textureRotation]
  );

  const thickness = Math.max(0.25, room.wallThickness / 12);
  const wallH = room.ceilingHeight || 10;
  const rx = room.x;
  const rz = room.y;

  const isRoomSelected = selectedElementIds.includes(room.id);

  // Build wall segments with real cutouts for doors and windows
  const buildWallPieces = (side: WallSide): WallPiece[] => {
    const wallLength =
      side === "north" || side === "south" ? room.width : room.height;

    const mergedOpenings = showOpenings
      ? allRooms
          .filter((other) => other.id !== room.id)
          .flatMap((other) => {
            const matches: {
              id: string;
              offset: number;
              width: number;
              bottom: number;
              top: number;
            }[] = [];
            const opposite: Record<WallSide, WallSide> = {
              north: "south",
              south: "north",
              east: "west",
              west: "east",
            };
            const targetWall = opposite[side];
            const tol = 0.85;

            const isTouching =
              (side === "east" &&
                Math.abs(room.x + room.width - other.x) <= tol) ||
              (side === "west" &&
                Math.abs(room.x - (other.x + other.width)) <= tol) ||
              (side === "south" &&
                Math.abs(room.y + room.height - other.y) <= tol) ||
              (side === "north" &&
                Math.abs(room.y - (other.y + other.height)) <= tol);

            if (!isTouching) return matches;

            const axisDiff =
              side === "north" || side === "south"
                ? other.x - room.x
                : other.y - room.y;

            other.doors
              .filter((d) => d.wall === targetWall && d.sharedWall !== false)
              .forEach((d) => {
                matches.push({
                  id: `merged-${d.id}`,
                  offset: d.offset + axisDiff,
                  width: d.width,
                  bottom: 0,
                  top: Math.min(wallH, d.height || 7),
                });
              });

            other.windows
              .filter((w) => w.wall === targetWall && w.sharedWall !== false)
              .forEach((w) => {
                matches.push({
                  id: `merged-${w.id}`,
                  offset: w.offset + axisDiff,
                  width: w.width,
                  bottom: Math.min(wallH - 1, w.sillHeight ?? 2.8),
                  top: Math.min(
                    wallH,
                    (w.sillHeight ?? 2.8) + (w.height || 4.5)
                  ),
                });
              });

            return matches;
          })
      : [];

    // Collect spans already owned by an adjacent room's opposite wall
    // so merged/shared walls are rendered ONCE (eliminates 3D Z-fighting/jitter)
    const tol = 0.85;
    const sharedSkipIntervals: { start: number; end: number }[] = [];
    if (side === "west" || side === "north") {
      allRooms
        .filter((other) => other.id !== room.id)
        .forEach((other) => {
          const pairKey = [room.id, other.id].sort().join("|");
          if (separateWallPairs.includes(pairKey)) return;
          const touching =
            (side === "west" &&
              Math.abs(room.x - (other.x + other.width)) <= tol) ||
            (side === "north" &&
              Math.abs(room.y - (other.y + other.height)) <= tol);
          if (!touching) return;

          const oStart =
            side === "west" ? other.y - room.y : other.x - room.x;
          const oEnd =
            side === "west"
              ? other.y + other.height - room.y
              : other.x + other.width - room.x;

          const clampedStart = Math.max(0, oStart);
          const clampedEnd = Math.min(wallLength, oEnd);
          if (clampedEnd - clampedStart > 0.01) {
            sharedSkipIntervals.push({ start: clampedStart, end: clampedEnd });
          }
        });
    }

    const openings = showOpenings
      ? [
          ...room.doors
            .filter((d) => d.wall === side)
            .map((d) => ({
              id: d.id,
              offset: d.offset,
              width: d.width,
              bottom: 0,
              top: Math.min(wallH, d.height || 7),
            })),
          ...room.windows
            .filter((w) => w.wall === side)
            .map((w) => ({
              id: w.id,
              offset: w.offset,
              width: w.width,
              bottom: Math.min(wallH - 1, w.sillHeight ?? 2.8),
              top: Math.min(wallH, (w.sillHeight ?? 2.8) + (w.height || 4.5)),
            })),
          ...mergedOpenings,
        ].sort((a, b) => a.offset - b.offset)
      : [];

    const pieces: WallPiece[] = [];
    // Helper that subtracts any shared-wall intervals owned by a neighbor room
    const makePiece = (
      key: string,
      sStart: number,
      sEnd: number,
      yBottom: number,
      yTop: number
    ) => {
      const h = yTop - yBottom;
      if (sEnd - sStart <= 0.01 || h <= 0.01) return;

      // Subtract sharedSkipIntervals so duplicate coplanar wall geometry is never emitted
      let ranges: { start: number; end: number }[] = [{ start: sStart, end: sEnd }];
      for (const skip of sharedSkipIntervals) {
        const next: { start: number; end: number }[] = [];
        for (const r of ranges) {
          if (skip.end <= r.start || skip.start >= r.end) {
            next.push(r);
          } else {
            if (skip.start > r.start) {
              next.push({ start: r.start, end: skip.start });
            }
            if (skip.end < r.end) {
              next.push({ start: skip.end, end: r.end });
            }
          }
        }
        ranges = next;
      }

      const yMid = (yBottom + yTop) / 2;
      ranges.forEach((r, idx) => {
        const len = r.end - r.start;
        if (len <= 0.01) return;
        const sMid = (r.start + r.end) / 2;
        const subKey = idx === 0 ? key : `${key}-s${idx}`;

        if (side === "north") {
          pieces.push({
            key: subKey,
            pos: [rx + sMid, yMid, rz],
            size: [len, h, thickness],
          });
        } else if (side === "south") {
          pieces.push({
            key: subKey,
            pos: [rx + sMid, yMid, rz + room.height],
            size: [len, h, thickness],
          });
        } else if (side === "west") {
          pieces.push({
            key: subKey,
            pos: [rx, yMid, rz + sMid],
            size: [thickness, h, len],
          });
        } else {
          pieces.push({
            key: subKey,
            pos: [rx + room.width, yMid, rz + sMid],
            size: [thickness, h, len],
          });
        }
      });
    };

    let cursor = 0;
    openings.forEach((op) => {
      const start = Math.max(cursor, Math.min(wallLength, op.offset));
      const end = Math.max(start, Math.min(wallLength, op.offset + op.width));

      if (start > cursor) {
        makePiece(`${side}-solid-${cursor}-${start}`, cursor, start, 0, wallH);
      }
      if (op.bottom > 0) {
        makePiece(`${side}-sill-${op.id}`, start, end, 0, op.bottom);
      }
      if (op.top < wallH) {
        makePiece(`${side}-lintel-${op.id}`, start, end, op.top, wallH);
      }
      cursor = Math.max(cursor, end);
    });

    if (cursor < wallLength) {
      makePiece(`${side}-solid-${cursor}-${wallLength}`, cursor, wallLength, 0, wallH);
    }

    return pieces;
  };

  const renderOpenings3D = () => {
    if (!showOpenings) return null;

    const items: React.ReactNode[] = [];

    room.doors.forEach((door) => {
      const horizontal = door.wall === "north" || door.wall === "south";
      const dh = Math.min(wallH, door.height || 7);
      const mid = door.offset + door.width / 2;
      const isSel = selectedElementIds.includes(door.id);

      const pos: [number, number, number] =
        door.wall === "north"
          ? [rx + mid, dh / 2, rz]
          : door.wall === "south"
            ? [rx + mid, dh / 2, rz + room.height]
            : door.wall === "west"
              ? [rx, dh / 2, rz + mid]
              : [rx + room.width, dh / 2, rz + mid];

      const rotY = horizontal ? 0 : Math.PI / 2;
      items.push(
        <group
          key={door.id}
          position={pos}
          rotation={[0, rotY, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(door.id, e.shiftKey);
          }}
        >
          {/* Door Frame */}
          <mesh position={[-door.width / 2 + 0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.16, dh, thickness + 0.14]} />
            <meshStandardMaterial color={isSel ? "#f8be38" : door.frameColor || "#5C4233"} roughness={0.55} />
          </mesh>
          <mesh position={[door.width / 2 - 0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.16, dh, thickness + 0.14]} />
            <meshStandardMaterial color={isSel ? "#f8be38" : door.frameColor || "#5C4233"} roughness={0.55} />
          </mesh>
          <mesh position={[0, dh / 2 - 0.08, 0]} castShadow>
            <boxGeometry args={[door.width, 0.16, thickness + 0.14]} />
            <meshStandardMaterial color={isSel ? "#f8be38" : door.frameColor || "#5C4233"} roughness={0.55} />
          </mesh>
          {/* Door Leaf slightly ajar for realism */}
          <group position={[-door.width / 2 + 0.14, 0, 0]} rotation={[0, door.swing === "outward" ? -0.45 : 0.45, 0]}>
            <mesh position={[door.width / 2 - 0.14, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[door.width - 0.24, dh - 0.14, 0.14]} />
              <meshStandardMaterial color={isSel ? "#f8be38" : "#8D6A4E"} roughness={0.5} />
            </mesh>
            {/* Door Handle */}
            <mesh position={[door.width - 0.55, -0.35, 0.13]}>
              <sphereGeometry args={[0.09, 12, 12]} />
              <meshStandardMaterial color="#e2b13c" metalness={0.9} roughness={0.22} />
            </mesh>
          </group>
        </group>
      );
    });

    room.windows.forEach((win) => {
      const horizontal = win.wall === "north" || win.wall === "south";
      const wh = win.height || 4.5;
      const sill = win.sillHeight ?? 2.8;
      const mid = win.offset + win.width / 2;
      const yMid = sill + wh / 2;
      const isSel = selectedElementIds.includes(win.id);

      const pos: [number, number, number] =
        win.wall === "north"
          ? [rx + mid, yMid, rz]
          : win.wall === "south"
            ? [rx + mid, yMid, rz + room.height]
            : win.wall === "west"
              ? [rx, yMid, rz + mid]
              : [rx + room.width, yMid, rz + mid];

      const rotY = horizontal ? 0 : Math.PI / 2;
      const frameColor = isSel ? "#f8be38" : win.frameColor || "#3D3236";

      items.push(
        <group
          key={win.id}
          position={pos}
          rotation={[0, rotY, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(win.id, e.shiftKey);
          }}
        >
          {/* Outer frame */}
          <mesh position={[0, wh / 2 - 0.08, 0]} castShadow>
            <boxGeometry args={[win.width, 0.16, thickness + 0.12]} />
            <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.35} />
          </mesh>
          <mesh position={[0, -wh / 2 + 0.08, 0]} castShadow>
            <boxGeometry args={[win.width, 0.18, thickness + 0.2]} />
            <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.35} />
          </mesh>
          <mesh position={[-win.width / 2 + 0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.16, wh, thickness + 0.12]} />
            <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.35} />
          </mesh>
          <mesh position={[win.width / 2 - 0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.16, wh, thickness + 0.12]} />
            <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.35} />
          </mesh>
          {/* Center mullion */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.09, wh - 0.16, 0.12]} />
            <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.35} />
          </mesh>
          {/* Glass pane */}
          <mesh>
            <boxGeometry args={[win.width - 0.2, wh - 0.2, 0.06]} />
            <meshPhysicalMaterial
              color="#BFD8EF"
              transparent
              opacity={0.32}
              roughness={0.08}
              metalness={0.1}
              transmission={0.25}
            />
          </mesh>
        </group>
      );
    });

    return items;
  };

  return (
    <group position={[0, elevationY, 0]}>
      {/* Floor slab */}
      <mesh
        position={[rx + room.width / 2, -0.1, rz + room.height / 2]}
        receiveShadow
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.stopPropagation();
          onSelect(room.id, e.shiftKey);
          onStartRoomDrag?.(room.id, e.point.x - rx, e.point.z - rz);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(room.id, e.shiftKey);
        }}
      >
        <boxGeometry args={[room.width + thickness, 0.2, room.height + thickness]} />
        <meshStandardMaterial
          color={floorTexture ? "#ffffff" : room.floorColor}
          map={floorTexture ?? undefined}
          roughness={floorMat?.roughness ?? 0.65}
          metalness={floorMat?.metalness ?? 0.05}
          emissive={isRoomSelected ? "#f8be38" : "#000000"}
          emissiveIntensity={isRoomSelected ? 0.06 : 0}
        />
      </mesh>

      {/* Walls with real door/window openings */}
      {showWalls &&
        (["north", "south", "east", "west"] as WallSide[]).map((side) =>
          buildWallPieces(side).map((piece) => (
            <mesh
              key={piece.key}
              position={piece.pos}
              castShadow
              receiveShadow
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                e.stopPropagation();
                onSelect(room.id, e.shiftKey);
                onStartRoomDrag?.(room.id, e.point.x - rx, e.point.z - rz);
              }}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(room.id, e.shiftKey);
              }}
            >
              <boxGeometry args={piece.size} />
              <meshStandardMaterial
                color={wallTexture ? "#ffffff" : room.wallColor}
                map={wallTexture ?? undefined}
                roughness={wallMat?.roughness ?? 0.8}
                metalness={wallMat?.metalness ?? 0.02}
                polygonOffset
                polygonOffsetFactor={1}
                polygonOffsetUnits={1}
              />
            </mesh>
          ))
        )}

      {/* Optional ceiling */}
      {showCeiling && (
        <mesh position={[rx + room.width / 2, wallH + 0.08, rz + room.height / 2]}>
          <boxGeometry args={[room.width + thickness, 0.16, room.height + thickness]} />
          <meshStandardMaterial color={room.ceilingColor || "#F8F7F5"} roughness={0.9} />
        </mesh>
      )}

      {/* Doors & Windows */}
      {renderOpenings3D()}

      {/* Furniture */}
      {showFurniture &&
        room.furniture.map((item) => (
          <FurnitureModel3D
            key={item.id}
            item={item}
            roomOriginX={rx}
            roomOriginZ={rz}
            isSelected={selectedElementIds.includes(item.id)}
            isEditing={editingObjectId3D === item.id}
            transformMode={transformMode}
            onSelect={onSelect}
            onDoubleClick={onDoubleClickFurniture}
            onStartDirectDrag={(fId, ox, oz) =>
              onStartFurnitureDrag?.(room.id, fId, ox, oz)
            }
            onCommitTransform={(id, updates) =>
              onCommitFurnitureTransform?.(id, updates)
            }
            onDraggingChange={onDraggingChange}
            textureScale={textureScale}
            textureRotation={textureRotation}
          />
        ))}
    </group>
  );
});
