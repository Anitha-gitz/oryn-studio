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
  Move3D,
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
    balconies,
    updateBalcony,
    deleteBalcony,
    customWalls,
    updateCustomWall,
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
    setEditingObjectId3D,
    setViewMode,
    viewMode,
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
    rooms.flatMap((r) => r.furniture).find((f) => f.id === selectedElementId) ??
    null;

  const selectedDoor =
    rooms.flatMap((r) => r.doors).find((d) => d.id === selectedElementId) ?? null;

  const selectedWindow =
    rooms.flatMap((r) => r.windows).find((w) => w.id === selectedElementId) ??
    null;

  const selectedCustomWall =
    customWalls.find((w) => w.id === selectedElementId) ?? null;

  const selectedBalcony =
    balconies.find((b) => b.id === selectedElementId) ?? null;

  const isRoomSelected =
    room !== null &&
    (selectedElementId === room.id ||
      (!selectedFurniture &&
        !selectedDoor &&
        !selectedWindow &&
        !selectedBalcony &&
        !selectedCustomWall));

  const fieldCls =
    "w-full rounded border border-white/15 bg-[#160e12] px-2 py-1 text-[10px] text-white outline-none focus:border-[#BFD8EF]";

  const labelCls = "mb-0.5 block text-[10px] font-medium text-white/60";
  const sectionTitleCls =
    "flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[#BFD8EF] uppercase";

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#1e1419]">
      {/* Consistent Header */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 px-4 pr-10">
        <div className="flex items-center gap-2">
          <Settings2 size={15} className="text-[#BFD8EF]" />
          <h2 className="text-xs font-semibold tracking-[0.14em] text-[#DCEBFA] uppercase">
            Inspector
          </h2>
        </div>
        {selectedElementIds.length > 1 && (
          <span className="rounded bg-[#860239] px-1.5 py-0.5 text-[10px] font-medium text-[#DCEBFA]">
            {selectedElementIds.length} selected
          </span>
        )}
      </div>

      {/* Scrollable Properties */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 [scrollbar-color:#5a4650_transparent] [scrollbar-width:thin]">
        {!room ? (
          <p className="text-xs leading-relaxed text-white/50">
            Create a room from the Structure tab to start editing properties.
          </p>
        ) : selectedFurniture ? (
          <div className="space-y-5">
            {/* Selected Object Header */}
            <div className="flex items-center gap-2.5 rounded-lg border border-[#f8be38]/30 bg-[#f8be38]/[0.07] px-3 py-2.5">
              <Armchair size={16} className="shrink-0 text-[#f8be38]" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {selectedFurniture.name}
                </p>
                <p className="text-[10px] text-white/50 capitalize">
                  {selectedFurniture.category} · Arrow keys to nudge
                </p>
              </div>
            </div>

            {/* Quick Action Bar */}
            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={duplicateSelectedFurniture}
                title="Duplicate (Ctrl+D)"
                className="flex flex-col items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] py-2 text-[10px] text-white/80 transition hover:border-[#f8be38] hover:text-[#f8be38]"
              >
                <Copy size={13} /> Clone
              </button>
              <button
                type="button"
                onClick={() => {
                  if (viewMode === "2d") setViewMode("split");
                  setEditingObjectId3D(selectedFurniture.id);
                }}
                title="Edit with 3D Gizmo"
                className="flex flex-col items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] py-2 text-[10px] text-white/80 transition hover:border-[#67b3ff] hover:text-[#67b3ff]"
              >
                <Move3D size={13} /> Gizmo
              </button>
              <button
                type="button"
                onClick={toggleLockSelected}
                title="Lock / Unlock"
                className="flex flex-col items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] py-2 text-[10px] text-white/80 transition hover:border-[#BFD8EF]"
              >
                {selectedFurniture.locked ? (
                  <Lock size={13} />
                ) : (
                  <Unlock size={13} />
                )}
                {selectedFurniture.locked ? "Locked" : "Lock"}
              </button>
              <button
                type="button"
                onClick={() => toggleVisibility(selectedFurniture.id)}
                title="Show / Hide"
                className="flex flex-col items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] py-2 text-[10px] text-white/80 transition hover:border-[#BFD8EF]"
              >
                {selectedFurniture.visible ? (
                  <Eye size={13} />
                ) : (
                  <EyeOff size={13} />
                )}
                {selectedFurniture.visible ? "Hide" : "Show"}
              </button>
            </div>

            {/* Label */}
            <div>
              <label className={labelCls}>Object Name</label>
              <input
                value={selectedFurniture.name}
                onChange={(e) =>
                  updateFurniture(selectedFurniture.id, { name: e.target.value })
                }
                className={fieldCls}
              />
            </div>

            {/* Dimensions */}
            <section className="space-y-2.5 border-t border-white/10 pt-4">
              <p className={sectionTitleCls}>Dimensions (ft)</p>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className={labelCls}>Width</label>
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
                  <label className={labelCls}>Depth</label>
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
                  <label className={labelCls}>Height</label>
                  <input
                    type="number"
                    step="0.2"
                    min="0.05"
                    value={selectedFurniture.elevationHeight}
                    onChange={(e) =>
                      updateFurniture(selectedFurniture.id, {
                        elevationHeight: Math.max(
                          0.05,
                          Number(e.target.value) || 0.05
                        ),
                      })
                    }
                    className={fieldCls}
                  />
                </div>
              </div>
            </section>

            {/* Transform */}
            <section className="space-y-3 border-t border-white/10 pt-4">
              <p className={sectionTitleCls}>Position & Rotation</p>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className={labelCls}>X (ft)</label>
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
                  <label className={labelCls}>Y (ft)</label>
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
                  <label className={labelCls}>Elev</label>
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

              <div>
                <div className="mb-1 flex justify-between text-[11px] text-white/60">
                  <span>Rotation Angle</span>
                  <span className="font-mono text-[#f8be38]">
                    {selectedFurniture.rotation}°
                  </span>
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
            </section>

            {/* Material & Color */}
            <section className="space-y-3 border-t border-white/10 pt-4">
              <p className={sectionTitleCls}>Material Finish</p>
              <CustomColorPicker
                label="Surface Color"
                color={selectedFurniture.color}
                onChange={(hex) =>
                  updateFurniture(selectedFurniture.id, { color: hex })
                }
              />
              <div>
                <label className={labelCls}>Material Preset</label>
                <select
                  value={selectedFurniture.materialId}
                  onChange={(e) => {
                    const mat = MATERIAL_LIBRARY.find(
                      (m) => m.id === e.target.value
                    );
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
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px] text-white/60">
                  <span>Roughness</span>
                  <span className="font-mono">
                    {selectedFurniture.roughness.toFixed(2)}
                  </span>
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
                <div className="mb-1 flex justify-between text-[11px] text-white/60">
                  <span>Metalness</span>
                  <span className="font-mono">
                    {selectedFurniture.metalness.toFixed(2)}
                  </span>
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
            </section>

            <button
              type="button"
              onClick={() => deleteFurniture(selectedFurniture.id)}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-red-400/30 bg-red-950/30 py-2.5 text-xs font-medium text-red-300 transition hover:bg-red-900/40"
            >
              <Trash2 size={14} /> Delete Object
            </button>
          </div>
        ) : selectedDoor || selectedWindow ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5">
              {selectedDoor ? (
                <DoorOpen size={17} className="text-[#f8be38]" />
              ) : (
                <AppWindow size={17} className="text-[#BFD8EF]" />
              )}
              <span className="text-xs font-semibold text-white">
                {selectedDoor ? "Door Properties" : "Window Properties"}
              </span>
            </div>

            <div>
              <label className={labelCls}>Width (ft)</label>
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
              <label className={labelCls}>Height (ft)</label>
              <input
                type="number"
                step="0.2"
                min="1"
                max="14"
                value={(selectedDoor ?? selectedWindow)!.height ?? (selectedDoor ? 7 : 4.5)}
                onChange={(e) =>
                  updateOpening((selectedDoor ?? selectedWindow)!.id, {
                    height: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className={fieldCls}
              />
            </div>

            {selectedWindow && (
              <div>
                <label className={labelCls}>Sill Height from Floor (ft)</label>
                <input
                  type="number"
                  step="0.2"
                  min="0"
                  max="8"
                  value={selectedWindow.sillHeight ?? 2.8}
                  onChange={(e) =>
                    updateOpening(selectedWindow.id, {
                      sillHeight: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className={fieldCls}
                />
              </div>
            )}

            <div>
              <label className={labelCls}>Offset from Wall Start (ft)</label>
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
                <label className={labelCls}>Swing Direction</label>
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

            <label className="flex cursor-pointer items-center justify-between rounded-md border border-white/12 bg-white/[0.03] px-3 py-2 text-xs text-white/85">
              <span>Pass-through on merged wall</span>
              <input
                type="checkbox"
                checked={(selectedDoor ?? selectedWindow)!.sharedWall !== false}
                onChange={(e) =>
                  updateOpening((selectedDoor ?? selectedWindow)!.id, {
                    sharedWall: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#f8be38]"
              />
            </label>

            <button
              type="button"
              onClick={() => deleteOpening((selectedDoor ?? selectedWindow)!.id)}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-red-400/30 bg-red-950/30 py-2.5 text-xs font-medium text-red-300 transition hover:bg-red-900/40"
            >
              <Trash2 size={14} /> Remove Opening
            </button>
          </div>
        ) : selectedBalcony ? (
          <div className="space-y-4">
            <p className="text-xs font-semibold text-[#f8be38]">
              Balcony Properties
            </p>
            <div>
              <label className={labelCls}>Label</label>
              <input
                value={selectedBalcony.name}
                onChange={(e) =>
                  updateBalcony(selectedBalcony.id, { name: e.target.value })
                }
                className={fieldCls}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelCls}>Width (ft)</label>
                <input
                  type="number"
                  step="0.5"
                  min="2"
                  value={selectedBalcony.width}
                  onChange={(e) =>
                    updateBalcony(selectedBalcony.id, {
                      width: Math.max(2, Number(e.target.value) || 2),
                    })
                  }
                  className={fieldCls}
                />
              </div>
              <div>
                <label className={labelCls}>Depth (ft)</label>
                <input
                  type="number"
                  step="0.5"
                  min="2"
                  value={selectedBalcony.depth}
                  onChange={(e) =>
                    updateBalcony(selectedBalcony.id, {
                      depth: Math.max(2, Number(e.target.value) || 2),
                    })
                  }
                  className={fieldCls}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className={labelCls}>X (ft)</label>
                <input
                  type="number"
                  step="0.5"
                  value={selectedBalcony.x}
                  onChange={(e) =>
                    updateBalcony(selectedBalcony.id, {
                      x: Number(e.target.value) || 0,
                    })
                  }
                  className={fieldCls}
                />
              </div>
              <div>
                <label className={labelCls}>Y (ft)</label>
                <input
                  type="number"
                  step="0.5"
                  value={selectedBalcony.y}
                  onChange={(e) =>
                    updateBalcony(selectedBalcony.id, {
                      y: Number(e.target.value) || 0,
                    })
                  }
                  className={fieldCls}
                />
              </div>
              <div>
                <label className={labelCls}>Rail H</label>
                <input
                  type="number"
                  step="0.2"
                  min="2"
                  max="5"
                  value={selectedBalcony.railingHeight}
                  onChange={(e) =>
                    updateBalcony(selectedBalcony.id, {
                      railingHeight: Math.max(2, Number(e.target.value) || 3.4),
                    })
                  }
                  className={fieldCls}
                />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-white/60">
                <span>Orientation</span>
                <span className="font-mono text-[#f8be38]">{selectedBalcony.rotation}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                step="15"
                value={selectedBalcony.rotation}
                onChange={(e) =>
                  updateBalcony(selectedBalcony.id, {
                    rotation: Number(e.target.value),
                  })
                }
                className="w-full accent-[#f8be38]"
              />
            </div>
            <CustomColorPicker
              label="Floor Color"
              color={selectedBalcony.floorColor}
              onChange={(hex) =>
                updateBalcony(selectedBalcony.id, { floorColor: hex })
              }
            />
            <CustomColorPicker
              label="Railing Color"
              color={selectedBalcony.railingColor}
              onChange={(hex) =>
                updateBalcony(selectedBalcony.id, { railingColor: hex })
              }
            />
            <button
              type="button"
              onClick={() => deleteBalcony(selectedBalcony.id)}
              className="flex h-6 w-full items-center justify-center gap-1.5 rounded border border-red-400/30 bg-red-950/30 text-[10px] font-medium text-red-300 hover:bg-red-900/40"
            >
              <Trash2 size={11} /> Remove Balcony
            </button>
          </div>
        ) : selectedCustomWall ? (
          <div className="space-y-3.5">
            <p className="text-[11px] font-semibold text-[#f8be38]">
              Wall Properties
            </p>
            {(() => {
              const dx = selectedCustomWall.x2 - selectedCustomWall.x1;
              const dy = selectedCustomWall.y2 - selectedCustomWall.y1;
              const len = Math.max(0.1, Math.hypot(dx, dy));
              const angle = Math.atan2(dy, dx);
              return (
                <>
                  <div className="grid grid-cols-3 gap-1.5">
                    <div>
                      <label className={labelCls}>Length (ft)</label>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        value={Number(len.toFixed(2))}
                        onChange={(e) => {
                          const nextLen = Math.max(0.5, Number(e.target.value) || 0.5);
                          updateCustomWall(selectedCustomWall.id, {
                            x2: Number((selectedCustomWall.x1 + Math.cos(angle) * nextLen).toFixed(2)),
                            y2: Number((selectedCustomWall.y1 + Math.sin(angle) * nextLen).toFixed(2)),
                          });
                        }}
                        className={fieldCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Height (ft)</label>
                      <input
                        type="number"
                        step="0.5"
                        min="2"
                        max="24"
                        value={selectedCustomWall.height}
                        onChange={(e) =>
                          updateCustomWall(selectedCustomWall.id, {
                            height: Math.max(2, Number(e.target.value) || 10),
                          })
                        }
                        className={fieldCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Width (in)</label>
                      <input
                        type="number"
                        step="0.5"
                        min="2"
                        max="24"
                        value={selectedCustomWall.thickness}
                        onChange={(e) =>
                          updateCustomWall(selectedCustomWall.id, {
                            thickness: Math.max(2, Number(e.target.value) || 6),
                          })
                        }
                        className={fieldCls}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <label className={labelCls}>Start X / Y</label>
                      <div className="grid grid-cols-2 gap-1">
                        <input
                          type="number"
                          step="0.5"
                          value={selectedCustomWall.x1}
                          onChange={(e) =>
                            updateCustomWall(selectedCustomWall.id, {
                              x1: Number(e.target.value) || 0,
                            })
                          }
                          className={fieldCls}
                        />
                        <input
                          type="number"
                          step="0.5"
                          value={selectedCustomWall.y1}
                          onChange={(e) =>
                            updateCustomWall(selectedCustomWall.id, {
                              y1: Number(e.target.value) || 0,
                            })
                          }
                          className={fieldCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>End X / Y</label>
                      <div className="grid grid-cols-2 gap-1">
                        <input
                          type="number"
                          step="0.5"
                          value={selectedCustomWall.x2}
                          onChange={(e) =>
                            updateCustomWall(selectedCustomWall.id, {
                              x2: Number(e.target.value) || 0,
                            })
                          }
                          className={fieldCls}
                        />
                        <input
                          type="number"
                          step="0.5"
                          value={selectedCustomWall.y2}
                          onChange={(e) =>
                            updateCustomWall(selectedCustomWall.id, {
                              y2: Number(e.target.value) || 0,
                            })
                          }
                          className={fieldCls}
                        />
                      </div>
                    </div>
                  </div>
                  <CustomColorPicker
                    label="Wall Color"
                    color={selectedCustomWall.color}
                    onChange={(hex) =>
                      updateCustomWall(selectedCustomWall.id, { color: hex })
                    }
                  />
                  <p className="text-[10px] text-white/45">
                    Current length: {formatLength(len, settings.unit)}
                  </p>
                </>
              );
            })()}
            <button
              type="button"
              onClick={() => deleteCustomWall(selectedCustomWall.id)}
              className="flex h-6 w-full items-center justify-center gap-1.5 rounded border border-red-400/30 bg-red-950/30 text-[10px] font-medium text-red-300 hover:bg-red-900/40"
            >
              <Trash2 size={11} /> Remove Wall
            </button>
          </div>
        ) : isRoomSelected ? (
          <div className="space-y-5">
            {/* Room Geometry */}
            <section className="space-y-3 border-b border-white/10 pb-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[#f8be38]">
                  <Square size={14} />
                  <span className="text-[11px] font-semibold tracking-wider uppercase">
                    Room / Building
                  </span>
                </div>
                <span className="text-[10px] text-white/40">Drag or Arrow keys</span>
              </div>

              <div>
                <label className={labelCls}>Room Name</label>
                <input
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  className={fieldCls}
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className={labelCls}>W (ft)</label>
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
                  <label className={labelCls}>L (ft)</label>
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
                  <label className={labelCls}>H (ft)</label>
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
                className="h-6 w-full rounded border border-[#ad084d] bg-[#860239] text-[10px] font-medium text-[#DCEBFA] transition hover:bg-[#ad084d]"
              >
                Apply Dimensions
              </button>
            </section>

            {/* Total Area Card */}
            <div className="rounded-lg border border-[#ad084d]/35 bg-[#860239]/20 p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-[#BFD8EF]">
                <Ruler size={13} /> Total Floor Area
              </div>
              <p className="mt-1 font-serif text-2xl text-[#f8be38]">
                {formatArea(room.width * room.height, settings.unit)}
              </p>
            </div>

            {/* Wall Finish */}
            <section className="space-y-2.5 border-b border-white/10 pb-5">
              <div className={sectionTitleCls}>
                <Palette size={13} />
                <span>Wall Finish</span>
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
                    className={`h-6 rounded border-2 transition ${
                      room.wallColor === c
                        ? "border-[#f8be38]"
                        : "border-white/15 hover:border-white/50"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[11px] text-white/60">
                  <span>Wall Thickness</span>
                  <span className="font-mono text-[#DCEBFA]">
                    {room.wallThickness} in
                  </span>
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
            </section>

            {/* Floor & Ceiling Finish */}
            <section className="space-y-3">
              <p className={sectionTitleCls}>Floor & Ceiling</p>
              <CustomColorPicker
                label="Floor Color"
                color={room.floorColor}
                onChange={(hex) => updateRoom({ floorColor: hex })}
              />
              <div className="grid grid-cols-4 gap-1.5">
                {floorColors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => updateRoom({ floorColor: c })}
                    className={`h-6 rounded border-2 transition ${
                      room.floorColor === c
                        ? "border-[#f8be38]"
                        : "border-white/15 hover:border-white/50"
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
            </section>

            {rooms.length > 1 && (
              <button
                type="button"
                onClick={() => deleteRoom(room.id)}
                className="flex w-full items-center justify-center gap-2 rounded-md border border-red-400/25 bg-red-950/25 py-2.5 text-xs text-red-300 transition hover:bg-red-900/40"
              >
                <Trash2 size={14} /> Delete Room
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default PropertiesPanel;
