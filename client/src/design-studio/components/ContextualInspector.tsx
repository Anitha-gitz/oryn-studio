import { useEffect, useRef, useState } from "react";
import {
  X,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Lock,
  Unlock,
  Copy,
  Trash2,
  ChevronDown,
  Palette,
  Ruler,
  Move,
} from "lucide-react";
import { useEditorStore } from "../store/editorStore";
import CustomColorPicker from "./CustomColorPicker";
import PropertiesPanel from "./PropertiesPanel";

interface ContextualInspectorProps {
  open: boolean;
  position: { x: number; y: number } | null;
  onClose: () => void;
}

/**
 * Canva-style floating contextual inspector popup that opens near the
 * right-clicked object so the 2D/3D workspace stays completely unobstructed.
 */
export default function ContextualInspector({
  open,
  position,
  onClose,
}: ContextualInspectorProps) {
  const {
    rooms,
    customWalls,
    customFloors,
    cameraLocked,
    toggleCameraLocked,
    selectedElementId,
    selectedElementIds,
    updateFurniture,
    deleteFurniture,
    duplicateSelectedFurniture,
    toggleLockSelected,
    addCustomWallOpening,
    deleteCustomWallOpening,
    updateCustomWall,
    deleteCustomWall,
    updateCustomFloor,
    deleteCustomFloor,
  } = useEditorStore();

  const [openSection, setOpenSection] = useState<string>("rotate");
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const dragOffsetRef = useRef<{ dx: number; dy: number } | null>(null);

  // Reset custom dragged position whenever a new right-click origin opens
  useEffect(() => {
    setDragPos(null);
  }, [position?.x, position?.y, open]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragOffsetRef.current) return;
      const nextX = Math.max(
        8,
        Math.min(window.innerWidth - 288, e.clientX - dragOffsetRef.current.dx)
      );
      const nextY = Math.max(
        40,
        Math.min(window.innerHeight - 120, e.clientY - dragOffsetRef.current.dy)
      );
      setDragPos({ x: nextX, y: nextY });
    };
    const onUp = () => {
      dragOffsetRef.current = null;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  if (!open) return null;

  const allFurniture = rooms.flatMap((r) => r.furniture);
  const selectedItems = allFurniture.filter((f) =>
    selectedElementIds.includes(f.id)
  );
  const singleFurn =
    selectedItems.length === 1
      ? selectedItems[0]
      : allFurniture.find((f) => f.id === selectedElementId) ?? null;
  const selectedWall =
    customWalls.find((w) => w.id === selectedElementId) ?? null;
  const selectedFloor =
    customFloors.find((f) => f.id === selectedElementId) ?? null;

  // Smart positioning clamped strictly inside the visible browser viewport
  const maxPopupH = Math.max(260, window.innerHeight - 96);
  const defaultLeft = position
    ? Math.max(12, Math.min(window.innerWidth - 296, position.x + 12))
    : Math.max(12, window.innerWidth - 300);
  const defaultTop = position
    ? Math.max(78, Math.min(window.innerHeight - Math.min(440, maxPopupH) - 16, position.y - 16))
    : 82;
  const left = dragPos?.x ?? defaultLeft;
  const top = dragPos?.y ?? defaultTop;

  const isMulti = selectedItems.length > 1;

  const rotateMultiBy = (degDelta: number) => {
    selectedItems.forEach((item) => {
      if (item.locked) return;
      updateFurniture(item.id, {
        rotation: ((item.rotation + degDelta) % 360 + 360) % 360,
      });
    });
  };

  const nudgeMultiBy = (dx: number, dy: number) => {
    selectedItems.forEach((item) => {
      if (item.locked) return;
      updateFurniture(item.id, {
        x: Number((item.x + dx).toFixed(2)),
        y: Number((item.y + dy).toFixed(2)),
      });
    });
  };

  const deleteMulti = () => {
    selectedItems.forEach((item) => {
      if (!item.locked) deleteFurniture(item.id);
    });
    onClose();
  };

  return (
    <div
      style={{ left, top, maxHeight: `${maxPopupH}px` }}
      onContextMenu={(e) => e.preventDefault()}
      onWheel={(e) => e.stopPropagation()}
      className="fixed z-50 flex w-[280px] flex-col overflow-hidden rounded-xl border border-[#f8be38]/35 bg-[#1e1419]/98 text-white shadow-2xl backdrop-blur-md"
    >
      {/* Draggable Sticky Header (like a floating Chrome tab) */}
      <div
        onMouseDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          dragOffsetRef.current = {
            dx: e.clientX - left,
            dy: e.clientY - top,
          };
        }}
        title="Drag header to move inspector"
        className="flex h-8 shrink-0 cursor-grab items-center justify-between border-b border-white/10 bg-[#170e13] px-3 select-none active:cursor-grabbing"
      >
        <span className="truncate text-[10px] font-semibold tracking-wider text-[#f8be38] uppercase">
          {isMulti
            ? `${selectedItems.length} Objects Selected`
            : singleFurn
              ? singleFurn.name
              : selectedWall
                ? "Drawn Wall"
                : selectedFloor
                  ? selectedFloor.name
                  : "Inspector"}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleCameraLocked}
            title={cameraLocked ? "Unlock 3D Camera View" : "Lock 3D Camera View"}
            aria-label={cameraLocked ? "Unlock 3D Camera View" : "Lock 3D Camera View"}
            className={`rounded p-1 transition ${
              cameraLocked
                ? "bg-[#f8be38] text-[#21151B]"
                : "text-white/55 hover:bg-white/10 hover:text-[#f8be38]"
            }`}
          >
            {cameraLocked ? <Lock size={12} /> : <Unlock size={12} />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contextual inspector"
            className="rounded p-1 text-white/55 hover:bg-white/10 hover:text-white"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y [scrollbar-color:#7a606c_transparent] [scrollbar-width:thin]">
        {isMulti ? (
          <div className="space-y-3 p-3">
            {/* Quick Multi-Actions */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={duplicateSelectedFurniture}
                className="flex flex-col items-center gap-1 rounded border border-white/12 bg-white/[0.04] py-2 text-[9px] hover:border-[#f8be38]"
              >
                <Copy size={12} /> Duplicate
              </button>
              <button
                type="button"
                onClick={toggleLockSelected}
                className="flex flex-col items-center gap-1 rounded border border-white/12 bg-white/[0.04] py-2 text-[9px] hover:border-[#BFD8EF]"
              >
                <Lock size={12} /> Lock/Unlock
              </button>
              <button
                type="button"
                onClick={deleteMulti}
                className="flex flex-col items-center gap-1 rounded border border-red-400/25 bg-red-950/30 py-2 text-[9px] text-red-300 hover:bg-red-900/40"
              >
                <Trash2 size={12} /> Delete
              </button>
            </div>

            {/* Rotate Together */}
            <div className="space-y-1.5 border-t border-white/10 pt-2.5">
              <p className="text-[10px] font-semibold text-[#BFD8EF]">
                Rotate Selected Together
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {[90, 180, 270].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => rotateMultiBy(deg)}
                    className="rounded border border-white/15 bg-white/[0.04] py-1 text-[10px] hover:border-[#f8be38]"
                  >
                    +{deg}°
                  </button>
                ))}
              </div>
            </div>

            {/* Move Together */}
            <div className="space-y-1.5 border-t border-white/10 pt-2.5">
              <p className="text-[10px] font-semibold text-[#BFD8EF]">
                Move Selected Together
              </p>
              <div className="grid grid-cols-3 gap-1">
                <span />
                <button
                  type="button"
                  onClick={() => nudgeMultiBy(0, -1)}
                  className="rounded border border-white/15 py-1 text-[10px] hover:border-[#f8be38]"
                >
                  ↑
                </button>
                <span />
                <button
                  type="button"
                  onClick={() => nudgeMultiBy(-1, 0)}
                  className="rounded border border-white/15 py-1 text-[10px] hover:border-[#f8be38]"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => nudgeMultiBy(0, 1)}
                  className="rounded border border-white/15 py-1 text-[10px] hover:border-[#f8be38]"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => nudgeMultiBy(1, 0)}
                  className="rounded border border-white/15 py-1 text-[10px] hover:border-[#f8be38]"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        ) : singleFurn ? (
          <div className="divide-y divide-white/10">
            {/* Quick Action Strip */}
            <div className="grid grid-cols-4 gap-1 p-2.5">
              <button
                type="button"
                onClick={duplicateSelectedFurniture}
                title="Duplicate"
                className="flex flex-col items-center gap-0.5 rounded py-1.5 text-[9px] text-white/80 hover:bg-white/10 hover:text-[#f8be38]"
              >
                <Copy size={13} /> Copy
              </button>
              <button
                type="button"
                onClick={toggleLockSelected}
                title="Lock / Unlock"
                className="flex flex-col items-center gap-0.5 rounded py-1.5 text-[9px] text-white/80 hover:bg-white/10 hover:text-[#BFD8EF]"
              >
                {singleFurn.locked ? <Lock size={13} /> : <Unlock size={13} />}
                {singleFurn.locked ? "Locked" : "Lock"}
              </button>
              <button
                type="button"
                onClick={() =>
                  updateFurniture(singleFurn.id, { flipX: !singleFurn.flipX })
                }
                title="Flip Horizontal"
                className={`flex flex-col items-center gap-0.5 rounded py-1.5 text-[9px] hover:bg-white/10 ${
                  singleFurn.flipX ? "text-[#f8be38]" : "text-white/80"
                }`}
              >
                <FlipHorizontal size={13} /> Flip H
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!singleFurn.locked) {
                    deleteFurniture(singleFurn.id);
                    onClose();
                  }
                }}
                title="Delete"
                className="flex flex-col items-center gap-0.5 rounded py-1.5 text-[9px] text-red-300 hover:bg-red-500/15"
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>

            {/* Indoor / Outdoor Staircase Placement */}
            {singleFurn.category === "staircase" && (
              <div className="space-y-1.5 px-3 py-2.5">
                <p className="text-[10px] font-semibold text-[#BFD8EF]">
                  Staircase Placement
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["indoor", "outdoor"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        const parentRoom = rooms.find((r) =>
                          r.furniture.some((f) => f.id === singleFurn.id)
                        );
                        updateFurniture(singleFurn.id, {
                          placement: mode,
                          ...(mode === "outdoor" && parentRoom
                            ? { x: Number((parentRoom.width + 1.5).toFixed(2)) }
                            : {}),
                        });
                      }}
                      className={`rounded border py-1 text-[10px] font-medium capitalize transition ${
                        (singleFurn.placement ?? "indoor") === mode
                          ? "border-[#f8be38] bg-[#f8be38]/20 text-[#f8be38]"
                          : "border-white/15 text-white/70 hover:border-white/40"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Rotate & Flip Accordion */}
            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenSection(openSection === "rotate" ? "" : "rotate")
                }
                className="flex w-full items-center justify-between px-3 py-2 text-[10px] font-semibold text-[#BFD8EF]"
              >
                <span className="flex items-center gap-1.5">
                  <RotateCw size={12} /> Rotate & Flip
                </span>
                <ChevronDown
                  size={12}
                  className={openSection === "rotate" ? "rotate-180" : ""}
                />
              </button>
              {openSection === "rotate" && (
                <div className="space-y-2 px-3 pb-3">
                  <div className="grid grid-cols-4 gap-1">
                    {[90, 180, 270, 0].map((deg) => (
                      <button
                        key={deg}
                        type="button"
                        disabled={singleFurn.locked}
                        onClick={() =>
                          updateFurniture(singleFurn.id, { rotation: deg })
                        }
                        className={`rounded border py-1 text-[10px] ${
                          singleFurn.rotation === deg
                            ? "border-[#f8be38] bg-[#f8be38]/15 text-[#f8be38]"
                            : "border-white/12 text-white/75 hover:border-white/40"
                        }`}
                      >
                        {deg}°
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="0"
                      max="360"
                      step="5"
                      disabled={singleFurn.locked}
                      value={singleFurn.rotation}
                      onChange={(e) =>
                        updateFurniture(singleFurn.id, {
                          rotation: Number(e.target.value),
                        })
                      }
                      className="flex-1 accent-[#f8be38]"
                    />
                    <span className="w-8 text-right font-mono text-[10px] text-[#f8be38]">
                      {singleFurn.rotation}°
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={singleFurn.locked}
                      onClick={() =>
                        updateFurniture(singleFurn.id, { flipX: !singleFurn.flipX })
                      }
                      className="flex items-center justify-center gap-1 rounded border border-white/15 py-1 text-[10px] hover:border-[#f8be38]"
                    >
                      <FlipHorizontal size={11} /> Horizontal
                    </button>
                    <button
                      type="button"
                      disabled={singleFurn.locked}
                      onClick={() =>
                        updateFurniture(singleFurn.id, { flipY: !singleFurn.flipY })
                      }
                      className="flex items-center justify-center gap-1 rounded border border-white/15 py-1 text-[10px] hover:border-[#f8be38]"
                    >
                      <FlipVertical size={11} /> Vertical
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Color & Material Accordion */}
            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenSection(openSection === "color" ? "" : "color")
                }
                className="flex w-full items-center justify-between px-3 py-2 text-[10px] font-semibold text-[#BFD8EF]"
              >
                <span className="flex items-center gap-1.5">
                  <Palette size={12} /> Color & Finish
                </span>
                <ChevronDown
                  size={12}
                  className={openSection === "color" ? "rotate-180" : ""}
                />
              </button>
              {openSection === "color" && (
                <div className="px-3 pb-3">
                  <CustomColorPicker
                    color={singleFurn.color}
                    onChange={(hex) =>
                      updateFurniture(singleFurn.id, { color: hex })
                    }
                  />
                </div>
              )}
            </div>

            {/* Dimensions Accordion */}
            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenSection(openSection === "dims" ? "" : "dims")
                }
                className="flex w-full items-center justify-between px-3 py-2 text-[10px] font-semibold text-[#BFD8EF]"
              >
                <span className="flex items-center gap-1.5">
                  <Ruler size={12} /> Dimensions (ft)
                </span>
                <ChevronDown
                  size={12}
                  className={openSection === "dims" ? "rotate-180" : ""}
                />
              </button>
              {openSection === "dims" && (
                <div className="grid grid-cols-3 gap-1.5 px-3 pb-3">
                  {(
                    [
                      { k: "width", lbl: "W", v: singleFurn.width },
                      { k: "height", lbl: "D", v: singleFurn.height },
                      { k: "elevationHeight", lbl: "H", v: singleFurn.elevationHeight },
                    ] as const
                  ).map((f) => (
                    <div key={f.k}>
                      <label className="text-[9px] text-white/50">{f.lbl}</label>
                      <input
                        type="number"
                        step="0.2"
                        min="0.2"
                        disabled={singleFurn.locked}
                        value={f.v}
                        onChange={(e) =>
                          updateFurniture(singleFurn.id, {
                            [f.k]: Math.max(0.2, Number(e.target.value) || 0.2),
                          })
                        }
                        className="w-full rounded border border-white/15 bg-[#160e12] px-1.5 py-1 text-[10px] text-white outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Position Accordion */}
            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenSection(openSection === "pos" ? "" : "pos")
                }
                className="flex w-full items-center justify-between px-3 py-2 text-[10px] font-semibold text-[#BFD8EF]"
              >
                <span className="flex items-center gap-1.5">
                  <Move size={12} /> Position (X, Y, Z)
                </span>
                <ChevronDown
                  size={12}
                  className={openSection === "pos" ? "rotate-180" : ""}
                />
              </button>
              {openSection === "pos" && (
                <div className="grid grid-cols-3 gap-1.5 px-3 pb-3">
                  {(
                    [
                      { k: "x", lbl: "X", v: singleFurn.x },
                      { k: "y", lbl: "Y", v: singleFurn.y },
                      { k: "z", lbl: "Z", v: singleFurn.z },
                    ] as const
                  ).map((f) => (
                    <div key={f.k}>
                      <label className="text-[9px] text-white/50">{f.lbl}</label>
                      <input
                        type="number"
                        step="0.25"
                        disabled={singleFurn.locked}
                        value={f.v}
                        onChange={(e) =>
                          updateFurniture(singleFurn.id, {
                            [f.k]: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full rounded border border-white/15 bg-[#160e12] px-1.5 py-1 text-[10px] text-white outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : selectedWall ? (
          <div className="space-y-3 p-3 text-[10px]">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] text-white/55">Height (ft)</label>
                <input
                  type="number"
                  step="0.5"
                  min="2"
                  value={selectedWall.height}
                  onChange={(e) =>
                    updateCustomWall(selectedWall.id, {
                      height: Math.max(2, Number(e.target.value) || 10),
                    })
                  }
                  className="w-full rounded border border-white/15 bg-[#160e12] px-1.5 py-1 text-[10px] text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[9px] text-white/55">Thickness (in)</label>
                <input
                  type="number"
                  step="1"
                  min="2"
                  max="24"
                  value={selectedWall.thickness}
                  onChange={(e) =>
                    updateCustomWall(selectedWall.id, {
                      thickness: Math.max(2, Number(e.target.value) || 6),
                    })
                  }
                  className="w-full rounded border border-white/15 bg-[#160e12] px-1.5 py-1 text-[10px] text-white outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[9px] text-white/55">Wall Color</label>
              <CustomColorPicker
                color={selectedWall.color}
                onChange={(color) =>
                  updateCustomWall(selectedWall.id, { color })
                }
              />
            </div>
            <div className="space-y-1.5 border-t border-white/10 pt-2.5">
              <p className="text-[10px] font-semibold text-[#BFD8EF]">
                Doors & Windows on Wall
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const len = Math.hypot(
                      selectedWall.x2 - selectedWall.x1,
                      selectedWall.y2 - selectedWall.y1
                    );
                    const w = Math.min(3, Math.max(1.5, len - 0.5));
                    addCustomWallOpening(selectedWall.id, {
                      type: "door",
                      offset: Math.max(0, Number(((len - w) / 2).toFixed(2))),
                      width: w,
                      height: 7,
                      sillHeight: 0,
                      swing: "inward",
                      frameColor: "#5C4233",
                    });
                  }}
                  className="rounded border border-white/15 bg-[#860239]/60 py-1 text-[10px] font-medium hover:bg-[#860239]"
                >
                  + Add Door
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const len = Math.hypot(
                      selectedWall.x2 - selectedWall.x1,
                      selectedWall.y2 - selectedWall.y1
                    );
                    const w = Math.min(4, Math.max(1.5, len - 0.5));
                    addCustomWallOpening(selectedWall.id, {
                      type: "window",
                      offset: Math.max(0, Number(((len - w) / 2).toFixed(2))),
                      width: w,
                      height: 4.5,
                      sillHeight: 2.8,
                      frameColor: "#3D3236",
                    });
                  }}
                  className="rounded border border-white/15 bg-[#67b3ff]/25 py-1 text-[10px] font-medium text-[#DCEBFA] hover:bg-[#67b3ff]/40"
                >
                  + Add Window
                </button>
              </div>
              {(selectedWall.openings ?? []).length > 0 && (
                <div className="space-y-1 pt-1">
                  {(selectedWall.openings ?? []).map((op) => (
                    <div
                      key={op.id}
                      className="flex items-center justify-between rounded border border-white/10 bg-white/[0.03] px-2 py-1"
                    >
                      <span className="capitalize text-white/80">
                        {op.type} ({op.width}×{op.height} ft)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          deleteCustomWallOpening(selectedWall.id, op.id)
                        }
                        className="text-red-300 hover:text-red-200"
                        title="Remove opening"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                deleteCustomWall(selectedWall.id);
                onClose();
              }}
              className="flex w-full items-center justify-center gap-1 rounded border border-red-400/25 bg-red-950/30 py-1.5 text-[10px] text-red-300 hover:bg-red-900/40"
            >
              <Trash2 size={11} /> Delete Wall
            </button>
          </div>
        ) : selectedFloor ? (
          <div className="space-y-3 p-3 text-[10px]">
            <div>
              <label className="text-[9px] text-white/55">Floor Name</label>
              <input
                type="text"
                value={selectedFloor.name}
                onChange={(e) =>
                  updateCustomFloor(selectedFloor.id, { name: e.target.value })
                }
                className="w-full rounded border border-white/15 bg-[#160e12] px-2 py-1 text-[10px] text-white outline-none"
              />
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <div>
                <label className="text-[9px] text-white/55">Width</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={selectedFloor.width}
                  onChange={(e) =>
                    updateCustomFloor(selectedFloor.id, {
                      width: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="w-full rounded border border-white/15 bg-[#160e12] px-1.5 py-1 text-[10px] text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[9px] text-white/55">Depth</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={selectedFloor.height}
                  onChange={(e) =>
                    updateCustomFloor(selectedFloor.id, {
                      height: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="w-full rounded border border-white/15 bg-[#160e12] px-1.5 py-1 text-[10px] text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[9px] text-white/55">Thick</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={selectedFloor.thickness}
                  onChange={(e) =>
                    updateCustomFloor(selectedFloor.id, {
                      thickness: Math.max(0.1, Number(e.target.value) || 0.4),
                    })
                  }
                  className="w-full rounded border border-white/15 bg-[#160e12] px-1.5 py-1 text-[10px] text-white outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[9px] text-white/55">Floor Color</label>
              <CustomColorPicker
                color={selectedFloor.color}
                onChange={(color) =>
                  updateCustomFloor(selectedFloor.id, { color })
                }
              />
            </div>
            <button
              type="button"
              onClick={() => {
                deleteCustomFloor(selectedFloor.id);
                onClose();
              }}
              className="flex w-full items-center justify-center gap-1 rounded border border-red-400/25 bg-red-950/30 py-1.5 text-[10px] text-red-300 hover:bg-red-900/40"
            >
              <Trash2 size={11} /> Delete Floor Slab
            </button>
          </div>
        ) : (
          <div className="p-1">
            <PropertiesPanel />
          </div>
        )}
      </div>
    </div>
  );
}
