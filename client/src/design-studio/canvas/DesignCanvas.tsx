import { Stage, Layer, Rect, Line, Text, Group, Circle } from "react-konva";
import type Konva from "konva";
import { useRef, useState } from "react";
import {
  useEditorStore,
  type WallSide,
  type FurnitureItem,
} from "../store/editorStore";
import { formatArea, formatLength, snapValue } from "../utils/units";
import { getDragPayload } from "../utils/dragPayload";

interface DesignCanvasProps {
  stageRef?: React.RefObject<Konva.Stage | null>;
}

const SCALE = 26; // pixels per foot at zoom = 1
const ORIGIN_X = 420;
const ORIGIN_Y = 300;
const CANVAS_W = 2000;
const CANVAS_H = 1400;

const DesignCanvas = ({ stageRef }: DesignCanvasProps) => {
  const {
    zoom,
    theme,
    activeTool,
    rooms,
    balconies,
    activeFloorId,
    customWalls,
    customFloors,
    annotations,
    settings,
    selectedElementIds,
    setSelectedElement,
    clearSelection,
    updateOpening,
    updateFurniture,
    updateBalcony,
    addCustomWall,
    updateCustomWall,
    addCustomWallOpening,
    addCustomFloor,
    updateCustomFloor,
    addAnnotation,
    addFurniture,
    addDoor,
    addWindow,
    updateRoom,
    selectedElementId,
    setZoom,
  } = useEditorStore();

  const localStageRef = useRef<Konva.Stage | null>(null);
  const effectiveStageRef = stageRef ?? localStageRef;
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const [draftStart, setDraftStart] = useState<{ x: number; y: number } | null>(null);
  const [draftCursor, setDraftCursor] = useState<{ x: number; y: number } | null>(null);

  const visibleRooms = rooms.filter(
    (r) => (r.floorId ?? "floor-ground") === activeFloorId
  );

  const handleDrop2D = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const payload = getDragPayload(e);
    const activeRoom = visibleRooms[0] ?? rooms[0];
    if (!payload || !activeRoom || !effectiveStageRef.current) return;

    const stageBox = effectiveStageRef.current.container().getBoundingClientRect();
    const px = (e.clientX - stageBox.left) / zoom;
    const py = (e.clientY - stageBox.top) / zoom;
    const ft = toFeetCoords(px, py);

    if (payload.kind === "furniture") {
      const item = payload.item;
      addFurniture({
        assetKey: item.assetKey,
        name: item.name,
        category: item.category,
        x: Math.max(0.2, Math.min(activeRoom.width - item.width - 0.2, Number((ft.x - activeRoom.x - item.width / 2).toFixed(2)))),
        y: Math.max(0.2, Math.min(activeRoom.height - item.depth - 0.2, Number((ft.y - activeRoom.y - item.depth / 2).toFixed(2)))),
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
      const lx = ft.x - activeRoom.x;
      const ly = ft.y - activeRoom.y;
      const dists: { wall: WallSide; d: number; off: number }[] = [
        { wall: "north", d: Math.abs(ly), off: lx },
        { wall: "south", d: Math.abs(activeRoom.height - ly), off: lx },
        { wall: "west", d: Math.abs(lx), off: ly },
        { wall: "east", d: Math.abs(activeRoom.width - lx), off: ly },
      ];
      dists.sort((a, b) => a.d - b.d);
      const nearest = dists[0];
      const maxLen = nearest.wall === "north" || nearest.wall === "south" ? activeRoom.width : activeRoom.height;
      const offset = Math.max(0, Math.min(maxLen - payload.width, Number((nearest.off - payload.width / 2).toFixed(2))));
      if (payload.openingType === "door") {
        addDoor({ wall: nearest.wall, width: payload.width, offset, swing: "inward" });
      } else {
        addWindow({ wall: nearest.wall, width: payload.width, offset });
      }
    }
  };

  const toFeetCoords = (px: number, py: number) => ({
    x: snapValue((px - ORIGIN_X) / SCALE, settings.gridSize, settings.snapToGrid),
    y: snapValue((py - ORIGIN_Y) / SCALE, settings.gridSize, settings.snapToGrid),
  });

  const handleWheel = (event: Konva.KonvaEventObject<WheelEvent>) => {
    if (!event.evt.ctrlKey && !event.evt.metaKey) return;
    event.evt.preventDefault();
    const factor = Math.exp(-event.evt.deltaY * 0.002);
    setZoom(zoom * factor);
  };

  const getPointerFeet = () => {
    const stage = effectiveStageRef.current;
    if (!stage) return null;
    const pos = stage.getPointerPosition();
    if (!pos) return null;
    return toFeetCoords(pos.x / zoom, pos.y / zoom);
  };

  const handleStageMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (activeTool === "wall" || activeTool === "measure" || activeTool === "floor") {
      const pt = getPointerFeet();
      if (!pt) return;
      if (!draftStart) {
        setDraftStart(pt);
        setDraftCursor(pt);
      } else {
        if (activeTool === "floor") {
          const x = Math.min(draftStart.x, pt.x);
          const y = Math.min(draftStart.y, pt.y);
          const width = Math.abs(pt.x - draftStart.x);
          const height = Math.abs(pt.y - draftStart.y);
          if (width > 0.5 && height > 0.5) {
            addCustomFloor({
              floorId: activeFloorId,
              name: `Floor Slab ${customFloors.length + 1}`,
              x: Number(x.toFixed(2)),
              y: Number(y.toFixed(2)),
              width: Number(width.toFixed(2)),
              height: Number(height.toFixed(2)),
              thickness: 0.4,
              color: "#CFC7BD",
              materialId: "concrete-smooth",
            });
          }
        } else {
          const dist = Math.hypot(pt.x - draftStart.x, pt.y - draftStart.y);
          if (dist > 0.4) {
            if (activeTool === "wall") {
              addCustomWall({
                floorId: activeFloorId,
                x1: draftStart.x,
                y1: draftStart.y,
                x2: pt.x,
                y2: pt.y,
                thickness: 6,
                height: 10,
                color: "#E9E3DB",
                materialId: "paint-cream",
                openings: [],
              });
            } else {
              addAnnotation({
                x1: draftStart.x,
                y1: draftStart.y,
                x2: pt.x,
                y2: pt.y,
              });
            }
          }
        }
        setDraftStart(null);
        setDraftCursor(null);
      }
      return;
    }

    if (e.target === e.target.getStage() || e.target.name() === "bg-rect") {
      clearSelection();
    }
  };

  const handleStageMouseMove = () => {
    if (!draftStart) return;
    const pt = getPointerFeet();
    if (pt) setDraftCursor(pt);
  };

  // Grid lines (brighter & crisper in Day / Light mode)
  const gridLines: React.ReactNode[] = [];
  if (settings.showGrid) {
    const stepPx = Math.max(12, settings.gridSize * SCALE);
    for (let x = 0; x <= CANVAS_W; x += stepPx) {
      const isMajor = Math.abs((x - ORIGIN_X) % (stepPx * 5)) < 1;
      gridLines.push(
        <Line
          key={`v-${x}`}
          points={[x, 0, x, CANVAS_H]}
          stroke={theme === "light" ? "#4A3D43" : "#DCEBFA"}
          strokeOpacity={isMajor ? (theme === "light" ? 0.22 : 0.09) : (theme === "light" ? 0.1 : 0.036)}
          strokeWidth={isMajor ? 1.1 : 0.65}
          listening={false}
        />
      );
    }
    for (let y = 0; y <= CANVAS_H; y += stepPx) {
      const isMajor = Math.abs((y - ORIGIN_Y) % (stepPx * 5)) < 1;
      gridLines.push(
        <Line
          key={`h-${y}`}
          points={[0, y, CANVAS_W, y]}
          stroke={theme === "light" ? "#4A3D43" : "#DCEBFA"}
          strokeOpacity={isMajor ? (theme === "light" ? 0.22 : 0.09) : (theme === "light" ? 0.1 : 0.036)}
          strokeWidth={isMajor ? 1.1 : 0.65}
          listening={false}
        />
      );
    }
  }

  const renderFurniture = (
    item: FurnitureItem,
    roomX: number,
    roomY: number,
    roomW: number,
    roomH: number
  ) => {
    if (!item.visible) return null;
    if (item.layer === "lighting" && !settings.layers.lighting) return null;
    if (item.layer !== "lighting" && !settings.layers.furniture) return null;

    const x = roomX + item.x * SCALE;
    const y = roomY + item.y * SCALE;
    const w = item.width * SCALE;
    const h = item.height * SCALE;
    const isSelected = selectedElementIds.includes(item.id);
    const canDrag = activeTool === "select" && !item.locked;

    return (
      <Group
        key={item.id}
        x={x + w / 2}
        y={y + h / 2}
        offsetX={w / 2}
        offsetY={h / 2}
        rotation={item.rotation}
        draggable={canDrag}
        dragBoundFunc={(pos) => {
          // Allow parking, outdoor stairs, outdoor AC units & items dragged onto balconies
          const floorBalconies = balconies.filter(
            (b) => (b.floorId ?? "floor-ground") === activeFloorId
          );
          const worldFtX = (pos.x - ORIGIN_X) / SCALE;
          const worldFtY = (pos.y - ORIGIN_Y) / SCALE;
          const overBalcony = floorBalconies.some(
            (b) =>
              worldFtX >= b.x - 0.5 &&
              worldFtX <= b.x + b.width + 0.5 &&
              worldFtY >= b.y - 0.5 &&
              worldFtY <= b.y + b.depth + 0.5
          );
          if (
            overBalcony ||
            item.category === "parking" ||
            item.placement === "outdoor" ||
            item.shape === "ac-outdoor"
          ) {
            return pos;
          }
          const minX = roomX + w / 2;
          const maxX = roomX + roomW - w / 2;
          const minY = roomY + h / 2;
          const maxY = roomY + roomH - h / 2;
          return {
            x: Math.max(minX, Math.min(maxX, pos.x)),
            y: Math.max(minY, Math.min(maxY, pos.y)),
          };
        }}
        onClick={(e) => {
          e.cancelBubble = true;
          setSelectedElement(item.id, e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey);
        }}
        onTap={() => setSelectedElement(item.id)}
        onDragStart={() => {
          if (!isSelected) setSelectedElement(item.id);
        }}
        onDragEnd={(e) => {
          const centerFtX = (e.target.x() - roomX) / SCALE;
          const centerFtY = (e.target.y() - roomY) / SCALE;
          const newX = snapValue(
            centerFtX - item.width / 2,
            settings.gridSize / 2,
            settings.snapToGrid
          );
          const newY = snapValue(
            centerFtY - item.height / 2,
            settings.gridSize / 2,
            settings.snapToGrid
          );
          updateFurniture(item.id, { x: newX, y: newY });
        }}
      >
        <Rect
          width={w}
          height={h}
          fill={item.shape === "rug" ? item.color : item.color}
          opacity={item.shape === "rug" ? 0.35 : 0.9}
          stroke={isSelected ? "#f8be38" : "#21151B"}
          strokeWidth={isSelected ? 2.5 : 1}
          dash={item.locked ? [4, 3] : undefined}
          cornerRadius={item.shape === "plant" ? w / 2 : 3}
          shadowColor="#000"
          shadowBlur={item.shape === "rug" ? 0 : 6}
          shadowOpacity={0.22}
        />
        {/* Subtle backrest indicator for sofas/chairs */}
        {(item.shape === "sofa" || item.shape === "armchair") && (
          <Rect
            x={2}
            y={2}
            width={Math.max(4, w - 4)}
            height={Math.min(10, h * 0.24)}
            fill="#21151B"
            opacity={0.22}
            cornerRadius={2}
            listening={false}
          />
        )}
        <Text
          width={w}
          height={h}
          text={item.name}
          align="center"
          verticalAlign="middle"
          fontSize={Math.max(8, Math.min(11, w / 6.5))}
          fill={item.shape === "rug" ? "#21151B" : "#181014"}
          fontStyle="600"
          padding={3}
          listening={false}
        />
      </Group>
    );
  };

  return (
    <div
      ref={wrapRef}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop2D}
      className={`relative h-full w-full overflow-auto bg-[#2a2126] transition ${
        isDragOver ? "ring-2 ring-inset ring-[#f8be38]" : ""
      }`}
    >
      {/* Subtle Top-Left 2D HUD */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-2 rounded-md border border-white/10 bg-[#21151B]/85 px-2.5 py-1.5 backdrop-blur-md">
        <span className="h-2 w-2 rounded-full bg-[#67b3ff]" />
        <span className="text-[10px] font-medium tracking-wider text-white/85 uppercase">
          2D Floor Plan
        </span>
        <span className="text-[10px] text-[#BFD8EF]">
          · {activeTool === "wall"
            ? "Click start & end to draw wall"
            : activeTool === "floor"
              ? "Click two corners to draw floor slab"
              : activeTool === "measure"
                ? "Click two points to measure"
                : activeTool === "door" || activeTool === "window"
                  ? `Click a wall to place ${activeTool}`
                  : `${visibleRooms.length} room${visibleRooms.length === 1 ? "" : "s"}`}
        </span>
      </div>

      <div className="flex min-h-full min-w-full items-center justify-center p-4">
        <Stage
          ref={effectiveStageRef}
          width={CANVAS_W * zoom}
          height={CANVAS_H * zoom}
          scaleX={zoom}
          scaleY={zoom}
          onWheel={handleWheel}
          onMouseDown={handleStageMouseDown}
          onMouseMove={handleStageMouseMove}
        >
          <Layer>
            <Rect
              name="bg-rect"
              x={0}
              y={0}
              width={CANVAS_W}
              height={CANVAS_H}
              fill={theme === "light" ? "#FAF8F5" : "#2a2126"}
            />
            {gridLines}

            {/* Drawable Custom Floors on active floor */}
            {customFloors
              .filter((cf) => (cf.floorId ?? "floor-ground") === activeFloorId)
              .map((cf) => {
                const fx = ORIGIN_X + cf.x * SCALE;
                const fy = ORIGIN_Y + cf.y * SCALE;
                const fw = cf.width * SCALE;
                const fh = cf.height * SCALE;
                const isSel = selectedElementIds.includes(cf.id);
                return (
                  <Group
                    key={cf.id}
                    x={fx}
                    y={fy}
                    draggable={activeTool === "select"}
                    onClick={(e) => {
                      e.cancelBubble = true;
                      setSelectedElement(cf.id, e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey);
                    }}
                    onDragEnd={(e) => {
                      const nextX = snapValue(
                        (e.target.x() - ORIGIN_X) / SCALE,
                        settings.gridSize / 2,
                        settings.snapToGrid
                      );
                      const nextY = snapValue(
                        (e.target.y() - ORIGIN_Y) / SCALE,
                        settings.gridSize / 2,
                        settings.snapToGrid
                      );
                      updateCustomFloor(cf.id, { x: nextX, y: nextY });
                    }}
                  >
                    <Rect
                      width={fw}
                      height={fh}
                      fill={cf.color}
                      opacity={0.72}
                      stroke={isSel ? "#f8be38" : "#6b5f56"}
                      strokeWidth={isSel ? 2.5 : 1.5}
                      dash={[4, 3]}
                      cornerRadius={2}
                    />
                    <Text
                      width={fw}
                      height={fh}
                      text={`${cf.name}\n${formatLength(cf.width, settings.unit)} × ${formatLength(cf.height, settings.unit)}`}
                      align="center"
                      verticalAlign="middle"
                      fontSize={9}
                      fontStyle="600"
                      fill="#21151B"
                      opacity={0.62}
                      listening={false}
                    />
                  </Group>
                );
              })}

            {/* Rooms on active floor */}
            {settings.layers.rooms &&
              visibleRooms.map((room) => {
                const rx = ORIGIN_X + room.x * SCALE;
                const ry = ORIGIN_Y + room.y * SCALE;
                const rw = room.width * SCALE;
                const rh = room.height * SCALE;
                const wallPx = Math.max(4, (room.wallThickness / 12) * SCALE);
                const isRoomSelected = selectedElementIds.includes(room.id);

                const wallSides: WallSide[] = ["north", "south", "east", "west"];

                const getWallSegments = (side: WallSide) => {
                  const len = side === "north" || side === "south" ? room.width : room.height;
                  const openings = settings.layers.openings
                    ? [...room.doors, ...room.windows]
                        .filter((o) => o.wall === side)
                        .sort((a, b) => a.offset - b.offset)
                    : [];

                  const segs: { key: string; points: number[] }[] = [];
                  let cursor = 0;

                  const pushSeg = (s: number, e: number) => {
                    if (e <= s) return;
                    const sp = s * SCALE;
                    const ep = e * SCALE;
                    const pts =
                      side === "north"
                        ? [rx + sp, ry, rx + ep, ry]
                        : side === "south"
                          ? [rx + sp, ry + rh, rx + ep, ry + rh]
                          : side === "west"
                            ? [rx, ry + sp, rx, ry + ep]
                            : [rx + rw, ry + sp, rx + rw, ry + ep];
                    segs.push({ key: `${room.id}-${side}-${s}-${e}`, points: pts });
                  };

                  openings.forEach((op) => {
                    const start = Math.max(cursor, Math.min(len, op.offset));
                    const end = Math.max(start, Math.min(len, op.offset + op.width));
                    pushSeg(cursor, start);
                    cursor = Math.max(cursor, end);
                  });
                  pushSeg(cursor, len);
                  return segs;
                };

                return (
                  <Group key={room.id}>
                    {/* Floor */}
                    <Rect
                      x={rx}
                      y={ry}
                      width={rw}
                      height={rh}
                      fill={room.floorColor}
                      stroke={isRoomSelected ? "#f8be38" : "transparent"}
                      strokeWidth={isRoomSelected ? 2 : 0}
                      shadowColor="#000"
                      shadowBlur={18}
                      shadowOpacity={0.28}
                      onClick={(e) => {
                        e.cancelBubble = true;
                        setSelectedElement(room.id, e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey);
                      }}
                    />

                    {/* Room Title Watermark */}
                    <Text
                      x={rx}
                      y={ry + rh / 2 - 16}
                      width={rw}
                      align="center"
                      text={room.name.toUpperCase()}
                      fontSize={13}
                      fontStyle="700"
                      letterSpacing={2}
                      fill="#21151B"
                      opacity={0.32}
                      listening={false}
                    />
                    <Text
                      x={rx}
                      y={ry + rh / 2 + 2}
                      width={rw}
                      align="center"
                      text={`${formatLength(room.width, settings.unit)} × ${formatLength(room.height, settings.unit)} · ${formatArea(room.width * room.height, settings.unit)}`}
                      fontSize={10}
                      fill="#860239"
                      opacity={0.6}
                      listening={false}
                    />

                    {/* Walls */}
                    {settings.layers.walls &&
                      wallSides.map((side) =>
                        getWallSegments(side).map((seg) => (
                          <Line
                            key={seg.key}
                            points={seg.points}
                            stroke={room.wallColor === "#E9E3DB" ? "#5c4a52" : room.wallColor}
                            strokeWidth={wallPx}
                            lineCap="square"
                            listening={false}
                          />
                        ))
                      )}

                    {/* Doors & Windows */}
                    {settings.layers.openings &&
                      [...room.doors, ...room.windows].map((op) => {
                        const horizontal = op.wall === "north" || op.wall === "south";
                        const wallLen = horizontal ? room.width : room.height;
                        const lengthPx = op.width * SCALE;
                        const gx = horizontal
                          ? rx + op.offset * SCALE
                          : op.wall === "west"
                            ? rx
                            : rx + rw;
                        const gy = horizontal
                          ? op.wall === "north"
                            ? ry
                            : ry + rh
                          : ry + op.offset * SCALE;
                        const isSel = selectedElementIds.includes(op.id);
                        const color = isSel
                          ? "#f8be38"
                          : op.type === "door"
                            ? "#ad084d"
                            : "#67b3ff";
                        const inward = op.wall === "north" || op.wall === "west" ? 1 : -1;
                        const swingDir =
                          op.type === "door" && op.swing === "outward" ? -1 : 1;

                        return (
                          <Group
                            key={op.id}
                            x={gx}
                            y={gy}
                            rotation={horizontal ? 0 : 90}
                            draggable={activeTool === "select"}
                            dragBoundFunc={(pos) => {
                              const maxOff = Math.max(0, wallLen - op.width) * SCALE;
                              if (horizontal) {
                                return {
                                  x: Math.max(rx, Math.min(rx + maxOff, pos.x)),
                                  y: gy,
                                };
                              }
                              return {
                                x: gx,
                                y: Math.max(ry, Math.min(ry + maxOff, pos.y)),
                              };
                            }}
                            onClick={(e) => {
                              e.cancelBubble = true;
                              setSelectedElement(op.id);
                            }}
                            onDragEnd={(e) => {
                              const val = horizontal
                                ? (e.target.x() - rx) / SCALE
                                : (e.target.y() - ry) / SCALE;
                              updateOpening(op.id, {
                                offset: Number(
                                  Math.max(0, Math.min(wallLen - op.width, val)).toFixed(2)
                                ),
                              });
                              e.target.position({ x: gx, y: gy });
                            }}
                          >
                            {op.type === "window" ? (
                              <>
                                <Line points={[0, -3.5, lengthPx, -3.5]} stroke={color} strokeWidth={3} />
                                <Line points={[0, 3.5, lengthPx, 3.5]} stroke={color} strokeWidth={3} />
                                <Line points={[0, 0, lengthPx, 0]} stroke="transparent" strokeWidth={18} />
                              </>
                            ) : (
                              <>
                                <Line
                                  points={[0, 0, 0, inward * swingDir * lengthPx]}
                                  stroke={color}
                                  strokeWidth={3}
                                />
                                <Line
                                  points={Array.from({ length: 17 }, (_, i) => {
                                    const ang =
                                      ((Math.PI / 2) * inward * swingDir * (16 - i)) / 16;
                                    return [
                                      Math.cos(ang) * lengthPx,
                                      Math.sin(ang) * lengthPx,
                                    ];
                                  }).flat()}
                                  stroke={color}
                                  strokeWidth={1.3}
                                  dash={[4, 4]}
                                />
                                <Line points={[0, 0, lengthPx, 0]} stroke="transparent" strokeWidth={18} />
                              </>
                            )}
                          </Group>
                        );
                      })}

                    {/* Furniture */}
                    {room.furniture.map((f) => renderFurniture(f, rx, ry, rw, rh))}

                    {/* Dimensions */}
                    {settings.showDimensions && settings.layers.dimensions && (
                      <>
                        <Line points={[rx, ry - 22, rx + rw, ry - 22]} stroke="#BFD8EF" strokeWidth={1} listening={false} />
                        <Line points={[rx, ry - 28, rx, ry - 16]} stroke="#BFD8EF" strokeWidth={1} listening={false} />
                        <Line points={[rx + rw, ry - 28, rx + rw, ry - 16]} stroke="#BFD8EF" strokeWidth={1} listening={false} />
                        <Text
                          x={rx}
                          y={ry - 39}
                          width={rw}
                          align="center"
                          text={formatLength(room.width, settings.unit)}
                          fontSize={11}
                          fill="#DCEBFA"
                          listening={false}
                        />

                        <Line points={[rx - 22, ry, rx - 22, ry + rh]} stroke="#BFD8EF" strokeWidth={1} listening={false} />
                        <Line points={[rx - 28, ry, rx - 16, ry]} stroke="#BFD8EF" strokeWidth={1} listening={false} />
                        <Line points={[rx - 28, ry + rh, rx - 16, ry + rh]} stroke="#BFD8EF" strokeWidth={1} listening={false} />
                        <Text
                          x={rx - 78}
                          y={ry + rh / 2 - 6}
                          width={52}
                          align="right"
                          text={formatLength(room.height, settings.unit)}
                          fontSize={11}
                          fill="#DCEBFA"
                          listening={false}
                        />
                      </>
                    )}
                  </Group>
                );
              })}

            {/* Balconies on active floor */}
            {balconies
              .filter((b) => b.floorId === activeFloorId)
              .map((b) => {
                const bx = ORIGIN_X + b.x * SCALE;
                const by = ORIGIN_Y + b.y * SCALE;
                const bw = b.width * SCALE;
                const bd = b.depth * SCALE;
                const isSel = selectedElementIds.includes(b.id);
                return (
                  <Group
                    key={b.id}
                    x={bx + bw / 2}
                    y={by + bd / 2}
                    offsetX={bw / 2}
                    offsetY={bd / 2}
                    rotation={b.rotation}
                    draggable={activeTool === "select"}
                    onClick={(e) => {
                      e.cancelBubble = true;
                      setSelectedElement(b.id, e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey);
                    }}
                    onDragEnd={(e) => {
                      const nextX = snapValue(
                        (e.target.x() - ORIGIN_X) / SCALE - b.width / 2,
                        settings.gridSize / 2,
                        settings.snapToGrid
                      );
                      const nextY = snapValue(
                        (e.target.y() - ORIGIN_Y) / SCALE - b.depth / 2,
                        settings.gridSize / 2,
                        settings.snapToGrid
                      );
                      updateBalcony(b.id, { x: nextX, y: nextY });
                    }}
                  >
                    <Rect
                      width={bw}
                      height={bd}
                      fill={b.floorColor}
                      opacity={0.78}
                      stroke={isSel ? "#f8be38" : b.railingColor}
                      strokeWidth={isSel ? 2.5 : 2}
                      dash={[6, 3]}
                      cornerRadius={2}
                    />
                    <Text
                      width={bw}
                      height={bd}
                      text={`${b.name.toUpperCase()}\n${formatLength(b.width, settings.unit)} × ${formatLength(b.depth, settings.unit)}`}
                      align="center"
                      verticalAlign="middle"
                      fontSize={9}
                      fontStyle="600"
                      fill="#21151B"
                      opacity={0.7}
                      listening={false}
                    />
                  </Group>
                );
              })}

            {/* Custom Walls (floor-filtered, selectable, draggable, supports doors & windows) */}
            {settings.layers.walls &&
              customWalls
                .filter(
                  (wall) => (wall.floorId ?? "floor-ground") === activeFloorId
                )
                .map((wall) => {
                  const isSel = selectedElementIds.includes(wall.id);
                  const dx = wall.x2 - wall.x1;
                  const dy = wall.y2 - wall.y1;
                  const len = Math.hypot(dx, dy);
                  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
                  const thickPx = Math.max(4, (wall.thickness / 12) * SCALE);
                  return (
                    <Group
                      key={wall.id}
                      draggable={activeTool === "select"}
                      onClick={(e) => {
                        e.cancelBubble = true;
                        if (
                          (activeTool === "door" || activeTool === "window") &&
                          len > 1
                        ) {
                          const pt = getPointerFeet();
                          if (pt) {
                            const t = Math.max(
                              0,
                              Math.min(
                                1,
                                ((pt.x - wall.x1) * dx + (pt.y - wall.y1) * dy) /
                                  (len * len)
                              )
                            );
                            const opW = activeTool === "door" ? 3 : 4;
                            const offset = Math.max(
                              0,
                              Math.min(
                                Math.max(0, len - opW),
                                Number((t * len - opW / 2).toFixed(2))
                              )
                            );
                            addCustomWallOpening(wall.id, {
                              type: activeTool,
                              offset,
                              width: Math.min(opW, len - 0.2),
                              height: activeTool === "door" ? 7 : 4.5,
                              sillHeight: activeTool === "door" ? 0 : 2.8,
                              swing: "inward",
                              frameColor:
                                activeTool === "door" ? "#5C4233" : "#3D3236",
                            });
                            return;
                          }
                        }
                        setSelectedElement(
                          wall.id,
                          e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey
                        );
                      }}
                      onDragEnd={(e) => {
                        const shiftX = snapValue(
                          e.target.x() / SCALE,
                          settings.gridSize / 2,
                          settings.snapToGrid
                        );
                        const shiftY = snapValue(
                          e.target.y() / SCALE,
                          settings.gridSize / 2,
                          settings.snapToGrid
                        );
                        e.target.position({ x: 0, y: 0 });
                        if (Math.abs(shiftX) > 0.01 || Math.abs(shiftY) > 0.01) {
                          updateCustomWall(wall.id, {
                            x1: Number((wall.x1 + shiftX).toFixed(2)),
                            y1: Number((wall.y1 + shiftY).toFixed(2)),
                            x2: Number((wall.x2 + shiftX).toFixed(2)),
                            y2: Number((wall.y2 + shiftY).toFixed(2)),
                          });
                        }
                      }}
                    >
                      <Line
                        points={[
                          ORIGIN_X + wall.x1 * SCALE,
                          ORIGIN_Y + wall.y1 * SCALE,
                          ORIGIN_X + wall.x2 * SCALE,
                          ORIGIN_Y + wall.y2 * SCALE,
                        ]}
                        stroke={
                          isSel
                            ? "#f8be38"
                            : wall.color === "#E9E3DB"
                              ? "#BFD8EF"
                              : wall.color
                        }
                        strokeWidth={thickPx}
                        lineCap="square"
                      />
                      {/* Render doors & windows on drawable walls */}
                      {settings.layers.openings &&
                        (wall.openings ?? []).map((op) => {
                          const ox = ORIGIN_X + wall.x1 * SCALE;
                          const oy = ORIGIN_Y + wall.y1 * SCALE;
                          const offPx = op.offset * SCALE;
                          const wPx = op.width * SCALE;
                          return (
                            <Group
                              key={op.id}
                              x={ox}
                              y={oy}
                              rotation={angleDeg}
                              listening={false}
                            >
                              <Line
                                points={[offPx, 0, offPx + wPx, 0]}
                                stroke={theme === "light" ? "#FAF8F5" : "#2a2126"}
                                strokeWidth={thickPx + 2}
                              />
                              {op.type === "window" ? (
                                <>
                                  <Line
                                    points={[offPx, -3, offPx + wPx, -3]}
                                    stroke="#67b3ff"
                                    strokeWidth={2.5}
                                  />
                                  <Line
                                    points={[offPx, 3, offPx + wPx, 3]}
                                    stroke="#67b3ff"
                                    strokeWidth={2.5}
                                  />
                                </>
                              ) : (
                                <>
                                  <Line
                                    points={[offPx, 0, offPx, wPx]}
                                    stroke="#ad084d"
                                    strokeWidth={2.5}
                                  />
                                  <Line
                                    points={Array.from({ length: 13 }, (_, i) => {
                                      const ang = ((Math.PI / 2) * (12 - i)) / 12;
                                      return [
                                        offPx + Math.cos(ang) * wPx,
                                        Math.sin(ang) * wPx,
                                      ];
                                    }).flat()}
                                    stroke="#ad084d"
                                    strokeWidth={1.1}
                                    dash={[3, 3]}
                                  />
                                </>
                              )}
                            </Group>
                          );
                        })}
                      {/* Wider hit target for effortless selection */}
                      <Line
                        points={[
                          ORIGIN_X + wall.x1 * SCALE,
                          ORIGIN_Y + wall.y1 * SCALE,
                          ORIGIN_X + wall.x2 * SCALE,
                          ORIGIN_Y + wall.y2 * SCALE,
                        ]}
                        stroke="transparent"
                        strokeWidth={18}
                      />
                    </Group>
                  );
                })}

            {/* Measurement Annotations */}
            {settings.layers.dimensions &&
              annotations.map((ann) => {
                const x1 = ORIGIN_X + ann.x1 * SCALE;
                const y1 = ORIGIN_Y + ann.y1 * SCALE;
                const x2 = ORIGIN_X + ann.x2 * SCALE;
                const y2 = ORIGIN_Y + ann.y2 * SCALE;
                const dist = Math.hypot(ann.x2 - ann.x1, ann.y2 - ann.y1);
                return (
                  <Group key={ann.id} listening={false}>
                    <Line
                      points={[x1, y1, x2, y2]}
                      stroke="#f8be38"
                      strokeWidth={1.5}
                      dash={[6, 4]}
                    />
                    <Circle x={x1} y={y1} radius={3.5} fill="#f8be38" />
                    <Circle x={x2} y={y2} radius={3.5} fill="#f8be38" />
                    <Text
                      x={(x1 + x2) / 2 - 36}
                      y={(y1 + y2) / 2 - 16}
                      width={72}
                      align="center"
                      text={ann.label || formatLength(dist, settings.unit)}
                      fontSize={11}
                      fontStyle="700"
                      fill="#f8be38"
                    />
                  </Group>
                );
              })}

            {/* Live draft preview for Wall / Measure / Floor tools */}
            {draftStart && draftCursor && activeTool === "floor" && (
              <Group listening={false}>
                <Rect
                  x={ORIGIN_X + Math.min(draftStart.x, draftCursor.x) * SCALE}
                  y={ORIGIN_Y + Math.min(draftStart.y, draftCursor.y) * SCALE}
                  width={Math.abs(draftCursor.x - draftStart.x) * SCALE}
                  height={Math.abs(draftCursor.y - draftStart.y) * SCALE}
                  fill="#67b3ff"
                  opacity={0.22}
                  stroke="#67b3ff"
                  strokeWidth={2}
                  dash={[6, 4]}
                />
                <Text
                  x={ORIGIN_X + Math.min(draftStart.x, draftCursor.x) * SCALE}
                  y={ORIGIN_Y + Math.min(draftStart.y, draftCursor.y) * SCALE - 18}
                  width={Math.max(80, Math.abs(draftCursor.x - draftStart.x) * SCALE)}
                  align="center"
                  text={`${formatLength(Math.abs(draftCursor.x - draftStart.x), settings.unit)} × ${formatLength(Math.abs(draftCursor.y - draftStart.y), settings.unit)}`}
                  fontSize={10}
                  fill="#67b3ff"
                  fontStyle="700"
                />
              </Group>
            )}
            {draftStart && draftCursor && activeTool !== "floor" && (
              <Group listening={false}>
                <Line
                  points={[
                    ORIGIN_X + draftStart.x * SCALE,
                    ORIGIN_Y + draftStart.y * SCALE,
                    ORIGIN_X + draftCursor.x * SCALE,
                    ORIGIN_Y + draftCursor.y * SCALE,
                  ]}
                  stroke={activeTool === "wall" ? "#67b3ff" : "#f8be38"}
                  strokeWidth={activeTool === "wall" ? 6 : 2}
                  dash={[6, 4]}
                />
                <Text
                  x={ORIGIN_X + ((draftStart.x + draftCursor.x) / 2) * SCALE - 35}
                  y={ORIGIN_Y + ((draftStart.y + draftCursor.y) / 2) * SCALE - 22}
                  width={70}
                  align="center"
                  text={formatLength(
                    Math.hypot(draftCursor.x - draftStart.x, draftCursor.y - draftStart.y),
                    settings.unit
                  )}
                  fontSize={11}
                  fill="#f8be38"
                  fontStyle="700"
                />
              </Group>
            )}
          </Layer>
        </Stage>
      </div>
    </div>
  );
};

export default DesignCanvas;
