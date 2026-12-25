import { useMemo, useState } from "react";
import {
  LayoutGrid,
  Armchair,
  Palette,
  Sun,
  Layers,
  Plus,
  Search,
  Trash2,
  Upload,
  Check,
  DoorOpen,
  AppWindow,
  GripVertical,
  Bed,
  UtensilsCrossed,
  Bath,
  Lamp,
  Flower2,
  Box,
  ChefHat,
} from "lucide-react";
import { setDragPayload } from "../utils/dragPayload";
import HelpTip from "./HelpTip";
import { useEditorStore } from "../store/editorStore";
import {
  FURNITURE_CATALOG,
  FURNITURE_CATEGORIES,
} from "../data/furnitureLibrary";
import {
  MATERIAL_CATEGORIES,
  MATERIAL_LIBRARY,
} from "../data/materialLibrary";
import OpeningControls from "./OpeningControls";
import { api } from "../services/api";
import type {
  FurnitureCategory,
  LayerVisibility,
  MaterialCategory,
  UnitSystem,
} from "../types/design.types";
import { formatArea, fromFeet, toFeet } from "../utils/units";

type SidebarTab = "rooms" | "furniture" | "materials" | "scene";

const StudioSidebar = () => {
  const [tab, setTab] = useState<SidebarTab>("furniture");
  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState<FurnitureCategory | "all">("all");
  const [activeMatCat, setActiveMatCat] = useState<MaterialCategory | "all">("all");
  const [matTarget, setMatTarget] = useState<"floor" | "wall" | "selected">("floor");

  const [newRoomName, setNewRoomName] = useState("Bedroom Suite");
  const [newRoomW, setNewRoomW] = useState("14");
  const [newRoomL, setNewRoomL] = useState("12");
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);

  const {
    rooms,
    room,
    activeRoomId,
    selectedElementId,
    settings,
    createRoom,
    setActiveRoomId,
    deleteRoom,
    updateRoom,
    updateFurniture,
    addFurniture,
    addFurnitureFromCatalog,
    updateSettings,
    setUnit,
    setLightingPreset,
    toggleLayer,
    addPointLight,
    deletePointLight,
  } = useEditorStore();

  const filteredFurniture = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FURNITURE_CATALOG.filter((item) => {
      const catOk = activeCat === "all" || item.category === activeCat;
      const qOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [search, activeCat]);

  const filteredMaterials = useMemo(() => {
    return MATERIAL_LIBRARY.filter(
      (m) => activeMatCat === "all" || m.category === activeMatCat
    );
  }, [activeMatCat]);

  const handleCreateRoom = () => {
    const wFt = toFeet(Number(newRoomW) || 12, settings.unit);
    const lFt = toFeet(Number(newRoomL) || 10, settings.unit);
    createRoom(
      Math.max(4, Math.min(80, Number(wFt.toFixed(2)))),
      Math.max(4, Math.min(80, Number(lFt.toFixed(2)))),
      newRoomName.trim() || "New Room"
    );
  };

  const applyMaterial = (matId: string, color: string, roughness: number, metalness: number) => {
    if (matTarget === "selected" && selectedElementId && room) {
      const isFurn = room.furniture.some((f) => f.id === selectedElementId);
      if (isFurn) {
        updateFurniture(selectedElementId, {
          materialId: matId,
          color,
          roughness,
          metalness,
        });
        return;
      }
    }
    if (!room) return;
    if (matTarget === "wall") {
      updateRoom({ wallMaterialId: matId, wallColor: color }, room.id);
    } else {
      updateRoom({ floorMaterialId: matId, floorColor: color }, room.id);
    }
  };

  const handleModelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !room) return;
    setUploadMsg("Uploading model...");
    try {
      const uploaded = await api.uploadAsset("models", file);
      addFurniture({
        assetKey: "custom-glb",
        name: file.name.replace(/\.(glb|gltf)$/i, ""),
        category: "decor",
        x: Math.max(0.5, room.width / 2 - 1.5),
        y: Math.max(0.5, room.height / 2 - 1.5),
        width: 3,
        height: 3,
        elevationHeight: 3,
        color: "#CFC4B8",
        modelUrl: uploaded.url,
      });
      setUploadMsg("Model added to room!");
    } catch (err) {
      setUploadMsg(err instanceof Error ? err.message : "Upload failed");
    } finally {
      e.target.value = "";
      setTimeout(() => setUploadMsg(null), 3500);
    }
  };

  const tabs: { id: SidebarTab; label: string; icon: typeof Armchair }[] = [
    { id: "rooms", label: "Rooms", icon: LayoutGrid },
    { id: "furniture", label: "Library", icon: Armchair },
    { id: "materials", label: "Finish", icon: Palette },
    { id: "scene", label: "Scene", icon: Sun },
  ];

  const layerItems: { key: keyof LayerVisibility; label: string }[] = [
    { key: "rooms", label: "Rooms & Floors" },
    { key: "walls", label: "Walls" },
    { key: "openings", label: "Doors & Windows" },
    { key: "furniture", label: "Furniture" },
    { key: "lighting", label: "Lights" },
    { key: "dimensions", label: "Dimensions" },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#21151B]">
      {/* Compact Tab Rail */}
      <div className="grid shrink-0 grid-cols-4 border-b border-white/10">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex flex-col items-center gap-1 py-2.5 text-[9px] font-medium tracking-wider uppercase transition ${
                active
                  ? "border-b-2 border-[#f8be38] bg-[#860239]/25 text-[#f8be38]"
                  : "text-white/45 hover:bg-white/[0.03] hover:text-white/80"
              }`}
            >
              <Icon size={14} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Body */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 [scrollbar-color:#66515B_transparent] [scrollbar-width:thin]">
        {tab === "rooms" && (
          <div className="space-y-4">
            {/* Existing Rooms */}
            <div>
              <p className="mb-2 text-[9px] font-semibold tracking-[0.18em] text-[#BFD8EF] uppercase">
                Project Rooms ({rooms.length})
              </p>
              <div className="space-y-1.5">
                {rooms.map((r) => (
                  <div
                    key={r.id}
                    className={`flex items-center justify-between rounded border px-2.5 py-2 transition ${
                      r.id === activeRoomId
                        ? "border-[#f8be38]/60 bg-[#860239]/20"
                        : "border-white/10 bg-white/[0.02] hover:border-white/25"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveRoomId(r.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-[11px] font-medium text-white">
                        {r.name}
                      </p>
                      <p className="text-[9px] text-white/45">
                        {fromFeet(r.width, settings.unit).toFixed(1)} ×{" "}
                        {fromFeet(r.height, settings.unit).toFixed(1)} {settings.unit} ·{" "}
                        {formatArea(r.width * r.height, settings.unit)}
                      </p>
                    </button>
                    {rooms.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteRoom(r.id)}
                        title="Delete room"
                        className="ml-2 p-1 text-white/35 hover:text-red-300"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Add Room */}
            <div className="rounded border border-white/10 bg-white/[0.02] p-2.5">
              <p className="mb-2 text-[9px] font-semibold tracking-[0.16em] text-[#f8be38] uppercase">
                Add New Room
              </p>
              <input
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                placeholder="Room name"
                className="mb-2 w-full rounded border border-white/10 bg-[#1a1015] px-2 py-1.5 text-[11px] text-white outline-none focus:border-[#BFD8EF]"
              />
              <div className="mb-2 grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-0.5 block text-[9px] text-white/45">
                    Width ({settings.unit})
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newRoomW}
                    onChange={(e) => setNewRoomW(e.target.value)}
                    className="w-full rounded border border-white/10 bg-[#1a1015] px-2 py-1 text-[11px] text-white outline-none focus:border-[#BFD8EF]"
                  />
                </div>
                <div>
                  <label className="mb-0.5 block text-[9px] text-white/45">
                    Length ({settings.unit})
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newRoomL}
                    onChange={(e) => setNewRoomL(e.target.value)}
                    className="w-full rounded border border-white/10 bg-[#1a1015] px-2 py-1 text-[11px] text-white outline-none focus:border-[#BFD8EF]"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={handleCreateRoom}
                className="flex w-full items-center justify-center gap-1.5 rounded bg-[#f8be38] py-1.5 text-[10px] font-semibold text-[#21151B] transition hover:bg-[#ffcf5d]"
              >
                <Plus size={12} /> Create Room
              </button>
            </div>

            {/* Draggable Doors & Windows Quick Palette */}
            <div className="border-t border-white/10 pt-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[9px] font-semibold tracking-[0.16em] text-[#BFD8EF] uppercase">
                  Drag Openings to Wall
                </p>
                <HelpTip
                  title="Doors & Windows"
                  description="Drag a door or window directly onto any wall in 2D or 3D, or use the controls below."
                />
              </div>
              <div className="mb-3 grid grid-cols-2 gap-1.5">
                <div
                  draggable
                  onDragStart={(e) =>
                    setDragPayload(e, { kind: "opening", openingType: "door", width: 3.2 })
                  }
                  className="flex cursor-grab items-center justify-center gap-1.5 rounded border border-[#ad084d]/60 bg-[#860239]/25 py-2 text-[10px] text-[#DCEBFA] transition hover:border-[#f8be38] active:cursor-grabbing"
                >
                  <DoorOpen size={13} className="text-[#f8be38]" />
                  <span>Door</span>
                </div>
                <div
                  draggable
                  onDragStart={(e) =>
                    setDragPayload(e, { kind: "opening", openingType: "window", width: 4.5 })
                  }
                  className="flex cursor-grab items-center justify-center gap-1.5 rounded border border-[#67b3ff]/50 bg-[#67b3ff]/10 py-2 text-[10px] text-[#DCEBFA] transition hover:border-[#f8be38] active:cursor-grabbing"
                >
                  <AppWindow size={13} className="text-[#67b3ff]" />
                  <span>Window</span>
                </div>
              </div>
              <OpeningControls />
            </div>
          </div>
        )}

        {tab === "furniture" && (
          <div className="space-y-3">
            <div className="relative">
              <Search
                size={13}
                className="absolute top-1/2 left-2.5 -translate-y-1/2 text-white/35"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search furniture..."
                className="w-full rounded border border-white/10 bg-[#1a1015] py-1.5 pr-2 pl-8 text-[11px] text-white outline-none focus:border-[#BFD8EF]"
              />
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setActiveCat("all")}
                className={`rounded px-2 py-0.5 text-[9px] transition ${
                  activeCat === "all"
                    ? "bg-[#860239] text-[#DCEBFA]"
                    : "bg-white/[0.05] text-white/55 hover:text-white"
                }`}
              >
                All
              </button>
              {FURNITURE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCat(cat.id)}
                  className={`rounded px-2 py-0.5 text-[9px] transition ${
                    activeCat === cat.id
                      ? "bg-[#860239] text-[#DCEBFA]"
                      : "bg-white/[0.05] text-white/55 hover:text-white"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Visual Draggable Thumbnail Grid */}
            <div className="grid grid-cols-2 gap-1.5">
              {filteredFurniture.map((item) => {
                const CatIcon =
                  item.category === "bedroom"
                    ? Bed
                    : item.category === "kitchen"
                      ? ChefHat
                      : item.category === "bathroom"
                        ? Bath
                        : item.category === "dining"
                          ? UtensilsCrossed
                          : item.category === "lighting"
                            ? Lamp
                            : item.category === "decor"
                              ? Flower2
                              : item.category === "storage"
                                ? Box
                                : Armchair;
                return (
                  <button
                    key={item.assetKey}
                    type="button"
                    draggable
                    onDragStart={(e) =>
                      setDragPayload(e, { kind: "furniture", item })
                    }
                    onClick={() => addFurnitureFromCatalog(item)}
                    title={`${item.name} (${item.width}×${item.depth}×${item.height} ft) — Drag into 2D/3D or click to add`}
                    className="group relative flex cursor-grab flex-col items-center rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-center transition hover:border-[#f8be38]/70 hover:bg-[#860239]/18 active:cursor-grabbing"
                  >
                    <GripVertical
                      size={10}
                      className="absolute top-1.5 right-1 text-white/20 group-hover:text-[#f8be38]"
                    />
                    <div
                      className="mb-1.5 flex h-10 w-full items-center justify-center rounded border border-white/15"
                      style={{ backgroundColor: `${item.defaultColor}33` }}
                    >
                      <CatIcon
                        size={18}
                        style={{ color: item.defaultColor }}
                      />
                    </div>
                    <p className="w-full truncate text-[10px] font-medium text-white/90">
                      {item.name}
                    </p>
                    <p className="text-[8px] text-white/40">
                      {item.width}×{item.depth} ft
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Custom GLB/GLTF Upload */}
            <div className="border-t border-white/10 pt-3">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded border border-dashed border-[#BFD8EF]/40 bg-[#BFD8EF]/[0.05] px-2 py-2 text-[10px] text-[#DCEBFA] transition hover:border-[#f8be38] hover:text-[#f8be38]">
                <Upload size={13} />
                <span>Upload GLB / GLTF Model</span>
                <input
                  type="file"
                  accept=".glb,.gltf"
                  onChange={handleModelUpload}
                  className="hidden"
                />
              </label>
              {uploadMsg && (
                <p className="mt-1.5 text-center text-[9px] text-[#f8be38]">
                  {uploadMsg}
                </p>
              )}
            </div>
          </div>
        )}

        {tab === "materials" && (
          <div className="space-y-3">
            <div>
              <p className="mb-1.5 text-[9px] font-semibold tracking-[0.16em] text-[#BFD8EF] uppercase">
                Apply Finish To
              </p>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { id: "floor", label: "Floor" },
                    { id: "wall", label: "Walls" },
                    { id: "selected", label: "Object" },
                  ] as const
                ).map((tgt) => (
                  <button
                    key={tgt.id}
                    type="button"
                    onClick={() => setMatTarget(tgt.id)}
                    className={`rounded py-1.5 text-[10px] font-medium transition ${
                      matTarget === tgt.id
                        ? "bg-[#f8be38] text-[#21151B]"
                        : "bg-white/[0.05] text-white/60 hover:text-white"
                    }`}
                  >
                    {tgt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setActiveMatCat("all")}
                className={`rounded px-2 py-0.5 text-[9px] ${
                  activeMatCat === "all"
                    ? "bg-[#860239] text-[#DCEBFA]"
                    : "bg-white/[0.05] text-white/55"
                }`}
              >
                All
              </button>
              {MATERIAL_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveMatCat(c.id)}
                  className={`rounded px-2 py-0.5 text-[9px] ${
                    activeMatCat === c.id
                      ? "bg-[#860239] text-[#DCEBFA]"
                      : "bg-white/[0.05] text-white/55"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {filteredMaterials.map((mat) => (
                <button
                  key={mat.id}
                  type="button"
                  draggable
                  onDragStart={(e) =>
                    setDragPayload(e, { kind: "material", material: mat })
                  }
                  title={`Drag onto 2D/3D canvas or click to apply ${mat.name}`}
                  onClick={() =>
                    applyMaterial(mat.id, mat.color, mat.roughness, mat.metalness)
                  }
                  className="group cursor-grab overflow-hidden rounded border border-white/10 bg-white/[0.03] text-left transition hover:border-[#f8be38] active:cursor-grabbing"
                >
                  <div
                    className="h-10 w-full border-b border-white/10"
                    style={{
                      background: mat.accentColor
                        ? `linear-gradient(135deg, ${mat.color} 55%, ${mat.accentColor})`
                        : mat.color,
                    }}
                  />
                  <div className="p-1.5">
                    <p className="truncate text-[10px] font-medium text-white/90">
                      {mat.name}
                    </p>
                    <p className="text-[8px] capitalize text-white/40">
                      {mat.category}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <div className="border-t border-white/10 pt-3">
              <div className="mb-1 flex justify-between text-[9px] text-white/55">
                <span>Texture Scale</span>
                <span className="text-[#BFD8EF]">
                  {settings.textureScale.toFixed(1)}×
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.1"
                value={settings.textureScale}
                onChange={(e) =>
                  updateSettings({ textureScale: Number(e.target.value) })
                }
                className="w-full accent-[#f8be38]"
              />
            </div>
          </div>
        )}

        {tab === "scene" && (
          <div className="space-y-4">
            {/* Units */}
            <div>
              <p className="mb-1.5 text-[9px] font-semibold tracking-[0.16em] text-[#BFD8EF] uppercase">
                Measurement Unit
              </p>
              <div className="grid grid-cols-4 gap-1">
                {(["ft", "in", "m", "cm"] as UnitSystem[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    className={`rounded py-1.5 text-[10px] font-medium uppercase ${
                      settings.unit === u
                        ? "bg-[#f8be38] text-[#21151B]"
                        : "bg-white/[0.05] text-white/60 hover:text-white"
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid & Snap */}
            <div className="space-y-2 border-t border-white/10 pt-3">
              <p className="text-[9px] font-semibold tracking-[0.16em] text-[#BFD8EF] uppercase">
                Grid & Precision
              </p>
              {(
                [
                  { key: "showGrid", label: "Show Grid" },
                  { key: "snapToGrid", label: "Snap to Grid" },
                  { key: "showDimensions", label: "Dimension Labels" },
                  { key: "showCeiling", label: "Show 3D Ceiling" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => updateSettings({ [opt.key]: !settings[opt.key] })}
                  className="flex w-full items-center justify-between rounded border border-white/[0.07] bg-white/[0.02] px-2.5 py-1.5 text-[10px] text-white/80 hover:border-white/20"
                >
                  <span>{opt.label}</span>
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded ${
                      settings[opt.key]
                        ? "bg-[#f8be38] text-[#21151B]"
                        : "border border-white/25"
                    }`}
                  >
                    {settings[opt.key] && <Check size={10} />}
                  </span>
                </button>
              ))}
            </div>

            {/* Lighting */}
            <div className="space-y-2 border-t border-white/10 pt-3">
              <p className="text-[9px] font-semibold tracking-[0.16em] text-[#f8be38] uppercase">
                Lighting Mood
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {(["daylight", "golden", "evening", "night"] as const).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setLightingPreset(preset)}
                    className={`rounded py-1.5 text-[10px] capitalize transition ${
                      settings.lightingPreset === preset
                        ? "bg-[#860239] text-[#DCEBFA]"
                        : "bg-white/[0.05] text-white/60 hover:text-white"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[9px] text-white/55">
                  <span>Ambient</span>
                  <span>{settings.ambientIntensity.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.4"
                  step="0.05"
                  value={settings.ambientIntensity}
                  onChange={(e) =>
                    updateSettings({ ambientIntensity: Number(e.target.value) })
                  }
                  className="w-full accent-[#f8be38]"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[9px] text-white/55">
                  <span>Sunlight</span>
                  <span>{settings.directionalIntensity.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2.5"
                  step="0.05"
                  value={settings.directionalIntensity}
                  onChange={(e) =>
                    updateSettings({ directionalIntensity: Number(e.target.value) })
                  }
                  className="w-full accent-[#f8be38]"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  addPointLight({
                    name: `Light ${settings.pointLights.length + 1}`,
                    x: (room?.x ?? 0) + (room?.width ?? 12) / 2,
                    y: (room?.y ?? 0) + (room?.height ?? 10) / 2,
                    z: (room?.ceilingHeight ?? 10) - 1,
                    intensity: 1,
                    color: "#ffe7c2",
                  })
                }
                className="flex w-full items-center justify-center gap-1.5 rounded border border-white/15 bg-white/[0.04] py-1.5 text-[10px] text-[#DCEBFA] hover:border-[#f8be38]"
              >
                <Plus size={12} /> Add Ceiling Light
              </button>

              {settings.pointLights.map((pl) => (
                <div
                  key={pl.id}
                  className="flex items-center justify-between rounded border border-white/[0.08] bg-white/[0.02] px-2 py-1.5"
                >
                  <span className="truncate text-[10px] text-white/75">{pl.name}</span>
                  <button
                    type="button"
                    onClick={() => deletePointLight(pl.id)}
                    className="text-white/35 hover:text-red-300"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              ))}
            </div>

            {/* Layers */}
            <div className="space-y-1.5 border-t border-white/10 pt-3">
              <div className="mb-1 flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.16em] text-[#BFD8EF] uppercase">
                <Layers size={11} /> Layers
              </div>
              {layerItems.map((layer) => (
                <button
                  key={layer.key}
                  type="button"
                  onClick={() => toggleLayer(layer.key)}
                  className="flex w-full items-center justify-between rounded px-2 py-1 text-[10px] text-white/75 hover:bg-white/[0.04]"
                >
                  <span>{layer.label}</span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      settings.layers[layer.key] ? "bg-[#67b3ff]" : "bg-white/20"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudioSidebar;
