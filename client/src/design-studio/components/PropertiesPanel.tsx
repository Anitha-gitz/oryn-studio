import { useEffect, useState } from "react";
import {
  Settings2,
  Ruler,
  Palette,
  Square,
  DoorOpen,
  AppWindow,
  Trash2,
  Copy,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Armchair,
} from "lucide-react";
import { useEditorStore } from "../store/editorStore";
import { formatArea, formatLength } from "../utils/units";
import { MATERIAL_LIBRARY } from "../data/materialLibrary";
import CustomColorPicker from "./CustomColorPicker";

const wallColors = [
  "#E9E3DB",
  "#F2EFEA",
  "#860239",
  "#ad084d",
  "#443c40",
  "#21151B",
  "#BFD8EF",
  "#8C9A8B",
];

const floorColors = [
  "#C4A47E",
  "#6B4E37",
  "#E8DCCB",
  "#F0EDE8",
  "#9E9B97",
  "#4C4B4F",
  "#DCEBFA",
  "#443c40",
];

const PropertiesPanel = () => {
  const {
    room,
    rooms,
    customWalls,
    selectedElementId,
    selectedElementIds,
    settings,
    updateRoom,
    deleteRoom,
    deleteOpening,
    updateOpening,
    updateFurniture,
    deleteFurniture,
    duplicateSelectedFurniture,
    toggleLockSelected,
    toggleVisibility,
    deleteCustomWall,
  } = useEditorStore();

  const [roomName, setRoomName] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [ceilingH, setCeilingH] = useState("10");

  useEffect(() => {
    if (room) {
      setRoomName(room.name);
      setWidth(String(room.width));
      setHeight(String(room.height));
      setCeilingH(String(room.ceilingHeight || 10));
    }
  }, [room]);

  const selectedFurniture =
    rooms
      .flatMap((r) => r.furniture)
      .find((f) => f.id === selectedElementId) ?? null;

  const selectedDoor =
    rooms.flatMap((r) => r.doors).find((d) => d.id === selectedElementId) ?? null;

  const selectedWindow =
    rooms.flatMap((r) => r.windows).find((w) => w.id === selectedElementId) ?? null;

  const selectedCustomWall =
    customWalls.find((w) => w.id === selectedElementId) ?? null;

  const isRoomSelected =
    room !== null && (selectedElementId === room.id || (!selectedFurniture && !selectedDoor && !selectedWindow && !selectedCustomWall));

  const fieldCls =
    "w-full rounded border border-white/10 bg-[#1a1015] px-2 py-1.5 text-[11px] text-white outline-none focus:border-[#BFD8EF]";

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#21151B]">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 [scrollbar-color:#66515B_transparent] [scrollbar-width:thin]">
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <div className="flex items-center gap-1.5 text-[#BFD8EF]">
              <Settings2 size={14} />
              <h2 className="font-serif text-lg text-white">Properties</h2>
            </div>
            <p className="text-[9px] tracking-[0.14em] text-white/35 uppercase">
              {selectedElementIds.length > 1
                ? `${selectedElementIds.length} Selected`
                : "Inspector"}
            </p>
          </div>
        </div>

        {!room ? (
          <p className="text-[11px] text-white/40">
            Create a room from the Rooms tab to start designing.
          </p>
        ) : selectedFurniture ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Armchair size={14} className="text-[#f8be38]" />
              <span className="truncate text-xs font-medium text-white">
                {selectedFurniture.name}
              </span>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={duplicateSelectedFurniture}
                title="Duplicate"
                className="flex flex-col items-center gap-1 rounded border border-white/10 bg-white/[0.03] py-1.5 text-[9px] text-white/75 hover:border-[#f8be38] hover:text-[#f8be38]"
              >
                <Copy size={12} /> Clone
              </button>
              <button
                type="button"
                onClick={toggleLockSelected}
                title="Lock / Unlock"
                className="flex flex-col items-center gap-1 rounded border border-white/10 bg-white/[0.03] py-1.5 text-[9px] text-white/75 hover:border-[#BFD8EF]"
              >
                {selectedFurniture.locked ? <Lock size={12} /> : <Unlock size={12} />}
                {selectedFurniture.locked ? "Locked" : "Lock"}
              </button>
              <button
                type="button"
                onClick={() => toggleVisibility(selectedFurniture.id)}
                title="Show / Hide"
                className="flex flex-col items-center gap-1 rounded border border-white/10 bg-white/[0.03] py-1.5 text-[9px] text-white/75 hover:border-[#BFD8EF]"
              >
                {selectedFurniture.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                {selectedFurniture.visible ? "Shown" : "Hidden"}
              </button>
            </div>

            {/* Name */}
            <div>
              <label className="mb-1 block text-[9px] text-white/50">Label</label>
              <input
                value={selectedFurniture.name}
                onChange={(e) =>
                  updateFurniture(selectedFurniture.id, { name: e.target.value })
                }
                className={fieldCls}
              />
            </div>

            {/* Dimensions (ft) */}
            <div className="border-t border-white/10 pt-3">
              <p className="mb-2 text-[9px] font-semibold tracking-wider text-[#BFD8EF] uppercase">
                Dimensions (ft)
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                <div>
                  <label className="mb-0.5 block text-[8px] text-white/40">W</label>
                  <input
                    type="number"
                    step="0.2"
                    min="0.3"
                    value={selectedFurniture.width}
                    onChange={(e) =>
                      updateFurniture(selectedFurniture.id, {
                        width: Math.max(0.3, Number(e.target.value) || 0.3),
                      })
                    }
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="mb-0.5 block text-[8px] text-white/40">D</label>
                  <input
                    type="number"
                    step="0.2"
                    min="0.3"
                    value={selectedFurniture.height}
                    onChange={(e) =>
                      updateFurniture(selectedFurniture.id, {
                        height: Math.max(0.3, Number(e.target.value) || 0.3),
                      })
                    }
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="mb-0.5 block text-[8px] text-white/40">H</label>
                  <input
                    type="number"
                    step="0.2"
                    min="0.05"
                    value={selectedFurniture.elevationHeight}
                    onChange={(e) =>
                      updateFurniture(selectedFurniture.id, {
                        elevationHeight: Math.max(0.05, Number(e.target.value) || 0.05),
                      })
                    }
                    className={fieldCls}
                  />
                </div>
              </div>
            </div>

            {/* Position & Rotation */}
            <div className="border-t border-white/10 pt-3">
              <p className="mb-2 text-[9px] font-semibold tracking-wider text-[#BFD8EF] uppercase">
                Position & Rotation
              </p>
              <div className="mb-2 grid grid-cols-3 gap-1.5">
                <div>
                  <label className="mb-0.5 block text-[8px] text-white/40">X</label>
                  <input
                    type="number"
                    step="0.25"
                    value={selectedFurniture.x}
                    onChange={(e) =>
                      updateFurniture(selectedFurniture.id, {
                        x: Number(e.target.value) || 0,
                      })
                    }
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="mb-0.5 block text-[8px] text-white/40">Y</label>
                  <input
                    type="number"
                    step="0.25"
                    value={selectedFurniture.y}
                    onChange={(e) =>
                      updateFurniture(selectedFurniture.id, {
                        y: Number(e.target.value) || 0,
                      })
                    }
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="mb-0.5 block text-[8px] text-white/40">Elev</label>
                  <input
                    type="number"
                    step="0.25"
                    min="0"
                    value={selectedFurniture.z}
                    onChange={(e) =>
                      updateFurniture(selectedFurniture.id, {
                        z: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className={fieldCls}
                  />
                </div>
              </div>

              <div className="flex justify-between text-[9px] text-white/55">
                <span>Rotation</span>
                <span className="text-[#f8be38]">{selectedFurniture.rotation}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                step="5"
                value={selectedFurniture.rotation}
                onChange={(e) =>
                  updateFurniture(selectedFurniture.id, {
                    rotation: Number(e.target.value),
                  })
                }
                className="w-full accent-[#f8be38]"
              />
            </div>

            {/* Color & PBR Material */}
            <div className="space-y-2 border-t border-white/10 pt-3">
              <p className="text-[9px] font-semibold tracking-wider text-[#BFD8EF] uppercase">
                Material Finish
              </p>
              <CustomColorPicker
                label="Custom Color"
                color={selectedFurniture.color}
                onChange={(hex) =>
                  updateFurniture(selectedFurniture.id, { color: hex })
                }
              />
              <select
                value={selectedFurniture.materialId}
                onChange={(e) => {
                  const mat = MATERIAL_LIBRARY.find((m) => m.id === e.target.value);
                  if (mat) {
                    updateFurniture(selectedFurniture.id, {
                      materialId: mat.id,
                      color: mat.color,
                      roughness: mat.roughness,
                      metalness: mat.metalness,
                    });
                  }
                }}
                className={fieldCls}
              >
                {MATERIAL_LIBRARY.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.category})
                  </option>
                ))}
              </select>

              <div>
                <div className="flex justify-between text-[9px] text-white/50">
                  <span>Roughness</span>
                  <span>{selectedFurniture.roughness.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={selectedFurniture.roughness}
                  onChange={(e) =>
                    updateFurniture(selectedFurniture.id, {
                      roughness: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#f8be38]"
                />
              </div>

              <div>
                <div className="flex justify-between text-[9px] text-white/50">
                  <span>Metalness</span>
                  <span>{selectedFurniture.metalness.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={selectedFurniture.metalness}
                  onChange={(e) =>
                    updateFurniture(selectedFurniture.id, {
                      metalness: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#f8be38]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => deleteFurniture(selectedFurniture.id)}
              className="flex w-full items-center justify-center gap-2 rounded border border-red-400/30 bg-red-950/30 py-2 text-[10px] font-medium text-red-300 hover:bg-red-900/40"
            >
              <Trash2 size={12} /> Delete Object
            </button>
          </div>
        ) : selectedDoor || selectedWindow ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {selectedDoor ? (
                <DoorOpen size={15} className="text-[#f8be38]" />
              ) : (
                <AppWindow size={15} className="text-[#BFD8EF]" />
              )}
              <span className="text-xs font-medium text-white">
                {selectedDoor ? "Door Properties" : "Window Properties"}
              </span>
            </div>

            <div>
              <label className="mb-1 block text-[9px] text-white/50">
                Width (ft)
              </label>
              <input
                type="number"
                step="0.2"
                min="1"
                value={(selectedDoor ?? selectedWindow)!.width}
                onChange={(e) =>
                  updateOpening((selectedDoor ?? selectedWindow)!.id, {
                    width: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className={fieldCls}
              />
            </div>

            <div>
              <label className="mb-1 block text-[9px] text-white/50">
                Offset from Wall Start (ft)
              </label>
              <input
                type="number"
                step="0.2"
                min="0"
                value={(selectedDoor ?? selectedWindow)!.offset}
                onChange={(e) =>
                  updateOpening((selectedDoor ?? selectedWindow)!.id, {
                    offset: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className={fieldCls}
              />
            </div>

            {selectedDoor && (
              <div>
                <label className="mb-1 block text-[9px] text-white/50">
                  Swing Direction
                </label>
                <select
                  value={selectedDoor.swing}
                  onChange={(e) =>
                    updateOpening(selectedDoor.id, {
                      swing: e.target.value as "inward" | "outward",
                    })
                  }
                  className={fieldCls}
                >
                  <option value="inward">Inward</option>
                  <option value="outward">Outward</option>
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={() => deleteOpening((selectedDoor ?? selectedWindow)!.id)}
              className="flex w-full items-center justify-center gap-2 rounded border border-red-400/30 bg-red-950/30 py-2 text-[10px] font-medium text-red-300 hover:bg-red-900/40"
            >
              <Trash2 size={12} /> Remove Opening
            </button>
          </div>
        ) : selectedCustomWall ? (
          <div className="space-y-3">
            <p className="text-xs font-medium text-white">Custom Wall Segment</p>
            <p className="text-[10px] text-white/50">
              Length:{" "}
              {formatLength(
                Math.hypot(
                  selectedCustomWall.x2 - selectedCustomWall.x1,
                  selectedCustomWall.y2 - selectedCustomWall.y1
                ),
                settings.unit
              )}
            </p>
            <button
              type="button"
              onClick={() => deleteCustomWall(selectedCustomWall.id)}
              className="flex w-full items-center justify-center gap-2 rounded border border-red-400/30 bg-red-950/30 py-2 text-[10px] font-medium text-red-300 hover:bg-red-900/40"
            >
              <Trash2 size={12} /> Remove Wall
            </button>
          </div>
        ) : isRoomSelected ? (
          <div className="space-y-4">
            <div className="space-y-2.5 border-b border-white/10 pb-4">
              <div className="flex items-center gap-1.5 text-[#f8be38]">
                <Square size={13} />
                <span className="text-[10px] font-semibold uppercase tracking-wider">
                  Room Geometry
                </span>
              </div>

              <div>
                <label className="mb-1 block text-[9px] text-white/50">Room Name</label>
                <input
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  className={fieldCls}
                />
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <div>
                  <label className="mb-0.5 block text-[8px] text-white/45">W (ft)</label>
                  <input
                    type="number"
                    min="4"
                    max="80"
                    step="0.5"
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="mb-0.5 block text-[8px] text-white/45">L (ft)</label>
                  <input
                    type="number"
                    min="4"
                    max="80"
                    step="0.5"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="mb-0.5 block text-[8px] text-white/45">H (ft)</label>
                  <input
                    type="number"
                    min="7"
                    max="24"
                    step="0.5"
                    value={ceilingH}
                    onChange={(e) => setCeilingH(e.target.value)}
                    className={fieldCls}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  updateRoom({
                    name: roomName.trim() || room.name,
                    width: Math.max(4, Number(width) || room.width),
                    height: Math.max(4, Number(height) || room.height),
                    ceilingHeight: Math.max(7, Number(ceilingH) || 10),
                  })
                }
                className="w-full rounded border border-[#ad084d] bg-[#860239] py-1.5 text-[10px] font-medium text-[#DCEBFA] transition hover:bg-[#ad084d]"
              >
                Apply Dimensions
              </button>
            </div>

            {/* Area Summary */}
            <div className="rounded border border-[#ad084d]/30 bg-[#860239]/15 p-2.5">
              <div className="flex items-center gap-1.5 text-[9px] text-[#BFD8EF]">
                <Ruler size={12} /> Total Area
              </div>
              <p className="mt-1 font-serif text-xl text-[#f8be38]">
                {formatArea(room.width * room.height, settings.unit)}
              </p>
            </div>

            {/* Wall Color & Thickness */}
            <div className="space-y-2 border-b border-white/10 pb-4">
              <div className="flex items-center gap-1.5 text-[#BFD8EF]">
                <Palette size={13} />
                <span className="text-[10px] font-semibold uppercase tracking-wider">
                  Wall Finish
                </span>
              </div>
              <CustomColorPicker
                color={room.wallColor}
                onChange={(hex) => updateRoom({ wallColor: hex })}
              />
              <div className="grid grid-cols-4 gap-1.5">
                {wallColors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => updateRoom({ wallColor: c })}
                    className={`h-5 rounded border-2 ${
                      room.wallColor === c ? "border-[#f8be38]" : "border-white/15"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <div className="flex justify-between text-[9px] text-white/50">
                <span>Wall Thickness</span>
                <span className="text-[#DCEBFA]">{room.wallThickness} in</span>
              </div>
              <input
                type="range"
                min="3"
                max="14"
                step="0.5"
                value={room.wallThickness}
                onChange={(e) =>
                  updateRoom({ wallThickness: Number(e.target.value) })
                }
                className="w-full accent-[#f8be38]"
              />
            </div>

            {/* Floor Color */}
            <div className="space-y-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#BFD8EF]">
                Floor Finish
              </span>
              <CustomColorPicker
                color={room.floorColor}
                onChange={(hex) => updateRoom({ floorColor: hex })}
              />
              <div className="grid grid-cols-4 gap-1.5">
                {floorColors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => updateRoom({ floorColor: c })}
                    className={`h-5 rounded border-2 ${
                      room.floorColor === c ? "border-[#f8be38]" : "border-white/15"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <CustomColorPicker
                label="Ceiling Color"
                color={room.ceilingColor || "#F8F7F5"}
                onChange={(hex) => updateRoom({ ceilingColor: hex })}
              />
            </div>

            {rooms.length > 1 && (
              <button
                type="button"
                onClick={() => deleteRoom(room.id)}
                className="flex w-full items-center justify-center gap-2 rounded border border-red-400/25 bg-red-950/25 py-2 text-[10px] text-red-300 hover:bg-red-900/40"
              >
                <Trash2 size={12} /> Delete Room
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default PropertiesPanel;
