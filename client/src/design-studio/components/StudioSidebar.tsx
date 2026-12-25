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
  Sliders,
} from "lucide-react";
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
  RoofStyle,
  UnitSystem,
} from "../types/design.types";
import CustomColorPicker from "./CustomColorPicker";
import { formatArea, fromFeet, toFeet } from "../utils/units";
import { setDragPayload } from "../utils/dragPayload";
import HelpTip from "./HelpTip";
import FurniturePreview3D from "./FurniturePreview3D";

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
    floors,
    activeFloorId,
    setActiveFloorId,
    addFloor,
    renameFloor,
    deleteFloor,
    balconies,
    addBalcony,
    deleteBalcony,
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

  const applyMaterial = (
    matId: string,
    color: string,
    roughness: number,
    metalness: number
  ) => {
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
      setUploadMsg("Model added to room");
    } catch (err) {
      setUploadMsg(err instanceof Error ? err.message : "Upload failed");
    } finally {
      e.target.value = "";
      setTimeout(() => setUploadMsg(null), 3500);
    }
  };

  const tabs: { id: SidebarTab; label: string; icon: typeof Armchair; hint: string }[] = [
    { id: "furniture", label: "Library", icon: Armchair, hint: "Furniture, lighting & decor" },
    { id: "rooms", label: "Structure", icon: LayoutGrid, hint: "Rooms, doors & windows" },
    { id: "materials", label: "Materials", icon: Palette, hint: "Finishes & textures" },
    { id: "scene", label: "Scene", icon: Sliders, hint: "Units, grid, lights & layers" },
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
    <div className="flex h-full min-h-0 bg-[#1e1419]">
      {/* Canva-inspired Vertical Icon Tool Rail with Circular Active Indicator */}
      <nav
        aria-label="Studio Library Tabs"
        className="flex w-[66px] shrink-0 flex-col items-center gap-3 border-r border-white/10 bg-[#150c11] py-3.5"
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              title={t.hint}
              className="group flex flex-col items-center gap-1 transition"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                  active
                    ? "bg-[#860239] text-[#F8F7F5] shadow-md ring-2 ring-[#f8be38]/70"
                    : "bg-white/[0.04] text-white/55 group-hover:bg-white/[0.1] group-hover:text-white"
                }`}
              >
                <Icon size={16} />
              </span>
              <span
                className={`text-[9px] font-medium tracking-tight ${
                  active ? "text-[#f8be38]" : "text-white/50 group-hover:text-white/80"
                }`}
              >
                {t.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Active Drawer Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Drawer Header */}
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 px-4 pr-10">
          <h2 className="text-xs font-semibold tracking-[0.14em] text-[#DCEBFA] uppercase">
            {tabs.find((t) => t.id === tab)?.label}
          </h2>
          <HelpTip
            title={tabs.find((t) => t.id === tab)?.label || "Library"}
            description={
              tab === "furniture"
                ? "Click any item to auto-place, or drag directly into the 2D floor plan or 3D viewport."
                : tab === "rooms"
                  ? "Add connected rooms or drag doors & windows directly onto walls."
                  : tab === "materials"
                    ? "Select target surface or drag any finish swatch onto your floor, walls, or furniture."
                    : "Control measurement units, snapping grid, lighting mood, and layer visibility."
            }
          />
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3.5 [scrollbar-color:#5a4650_transparent] [scrollbar-width:thin]">
          {tab === "rooms" && (
            <div className="space-y-5">
              {/* Building Floors Manager */}
              <section>
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="text-[11px] font-semibold text-white/85">
                    Building Floors
                  </h3>
                  <button
                    type="button"
                    onClick={() => addFloor()}
                    className="inline-flex items-center gap-1 rounded bg-[#860239] px-2 py-0.5 text-[10px] font-medium text-[#DCEBFA] transition hover:bg-[#ad084d]"
                  >
                    <Plus size={10} /> Add Floor
                  </button>
                </div>
                <div className="space-y-1.5">
                  {floors.map((fl) => {
                    const active = fl.id === activeFloorId;
                    return (
                      <div
                        key={fl.id}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 transition ${
                          active
                            ? "border-[#f8be38]/70 bg-[#f8be38]/10"
                            : "border-white/10 bg-white/[0.03] hover:border-white/25"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveFloorId(fl.id)}
                          className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                            active
                              ? "bg-[#f8be38] text-[#21151B]"
                              : "bg-white/10 text-[#BFD8EF]"
                          }`}
                        >
                          L{fl.level}
                        </button>
                        <input
                          value={fl.name}
                          onChange={(e) => renameFloor(fl.id, e.target.value)}
                          onFocus={() => setActiveFloorId(fl.id)}
                          className="min-w-0 flex-1 bg-transparent text-xs font-medium text-white outline-none"
                        />
                        {floors.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deleteFloor(fl.id)}
                            title="Delete floor"
                            className="rounded p-1 text-white/40 hover:bg-red-500/15 hover:text-red-300"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Project Rooms List */}
              <section>
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="text-[11px] font-semibold text-white/80">
                    Project Rooms
                  </h3>
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-[#BFD8EF]">
                    {rooms.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {rooms.map((r) => (
                    <div
                      key={r.id}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2.5 transition ${
                        r.id === activeRoomId
                          ? "border-[#f8be38]/65 bg-[#860239]/25"
                          : "border-white/10 bg-white/[0.03] hover:border-white/25"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveRoomId(r.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-xs font-medium text-white">
                          {r.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-white/50">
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
                          className="ml-2 rounded p-1.5 text-white/40 transition hover:bg-red-500/15 hover:text-red-300"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* Create New Room Form */}
              <section className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                <h3 className="mb-2.5 text-[11px] font-semibold text-[#f8be38]">
                  Add New Room
                </h3>
                <label className="mb-1 block text-[11px] text-white/60">
                  Room Name
                </label>
                <input
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="Bedroom Suite"
                  className="mb-2.5 w-full rounded-md border border-white/15 bg-[#160e12] px-2.5 py-2 text-xs text-white outline-none focus:border-[#BFD8EF]"
                />
                <div className="mb-3 grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-white/60">
                      Width ({settings.unit})
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={newRoomW}
                      onChange={(e) => setNewRoomW(e.target.value)}
                      className="w-full rounded-md border border-white/15 bg-[#160e12] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#BFD8EF]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/60">
                      Length ({settings.unit})
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={newRoomL}
                      onChange={(e) => setNewRoomL(e.target.value)}
                      className="w-full rounded-md border border-white/15 bg-[#160e12] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#BFD8EF]"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCreateRoom}
                  className="flex h-6 w-full items-center justify-center gap-1 rounded bg-[#f8be38] px-2 text-[10px] font-semibold text-[#21151B] transition hover:bg-[#ffcf5d]"
                >
                  <Plus size={11} /> Create Room
                </button>
              </section>

              {/* Balconies */}
              <section className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-[11px] font-semibold text-white/85">
                    Balconies ({balconies.filter((b) => b.floorId === activeFloorId).length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => addBalcony()}
                    className="inline-flex h-5 items-center gap-1 rounded bg-[#860239] px-2 text-[9px] font-medium text-[#DCEBFA] transition hover:bg-[#ad084d]"
                  >
                    <Plus size={10} /> Add
                  </button>
                </div>
                {balconies
                  .filter((b) => b.floorId === activeFloorId)
                  .map((b) => (
                    <div
                      key={b.id}
                      className="mb-1 flex items-center justify-between rounded border border-white/10 bg-white/[0.02] px-2 py-1"
                    >
                      <span className="truncate text-[10px] text-white/80">
                        {b.name} · {b.width}×{b.depth} ft
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteBalcony(b.id)}
                        className="text-white/40 hover:text-red-300"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
              </section>

              {/* Roof Style Selector */}
              <section className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
                <h3 className="mb-2 text-[11px] font-semibold text-white/85">
                  3D Roof Style
                </h3>
                <div className="no-scrollbar mb-2 flex gap-1 overflow-x-auto pb-0.5">
                  {(["none", "flat", "gable", "hip", "shed"] as RoofStyle[]).map(
                    (rs) => (
                      <button
                        key={rs}
                        type="button"
                        onClick={() => updateSettings({ roofStyle: rs })}
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium capitalize transition ${
                          settings.roofStyle === rs
                            ? "bg-[#f8be38] text-[#21151B]"
                            : "bg-white/[0.06] text-white/70 hover:text-white"
                        }`}
                      >
                        {rs}
                      </button>
                    )
                  )}
                </div>
                {settings.roofStyle !== "none" && (
                  <div className="space-y-2">
                    <CustomColorPicker
                      label="Roof Color"
                      color={settings.roofColor}
                      onChange={(hex) => updateSettings({ roofColor: hex })}
                    />
                    {settings.roofStyle !== "flat" && (
                      <div>
                        <div className="mb-0.5 flex justify-between text-[10px] text-white/60">
                          <span>Roof Height / Pitch</span>
                          <span className="font-mono">{settings.roofHeight} ft</span>
                        </div>
                        <input
                          type="range"
                          min="2"
                          max="10"
                          step="0.5"
                          value={settings.roofHeight}
                          onChange={(e) =>
                            updateSettings({ roofHeight: Number(e.target.value) })
                          }
                          className="w-full accent-[#f8be38]"
                        />
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Draggable Doors & Windows */}
              <section className="border-t border-white/10 pt-4">
                <h3 className="mb-2.5 text-[11px] font-semibold text-white/80">
                  Drag Openings to Walls
                </h3>
                <div className="mb-4 grid grid-cols-2 gap-2">
                  <div
                    draggable
                    onDragStart={(e) =>
                      setDragPayload(e, { kind: "opening", openingType: "door", width: 3.2 })
                    }
                    className="flex cursor-grab items-center justify-center gap-1.5 rounded-lg border border-[#ad084d]/60 bg-[#860239]/25 py-2.5 text-xs font-medium text-[#DCEBFA] transition hover:border-[#f8be38] active:cursor-grabbing"
                  >
                    <DoorOpen size={15} className="text-[#f8be38]" />
                    <span>Door</span>
                  </div>
                  <div
                    draggable
                    onDragStart={(e) =>
                      setDragPayload(e, { kind: "opening", openingType: "window", width: 4.5 })
                    }
                    className="flex cursor-grab items-center justify-center gap-1.5 rounded-lg border border-[#67b3ff]/50 bg-[#67b3ff]/10 py-2.5 text-xs font-medium text-[#DCEBFA] transition hover:border-[#f8be38] active:cursor-grabbing"
                  >
                    <AppWindow size={15} className="text-[#67b3ff]" />
                    <span>Window</span>
                  </div>
                </div>
                <OpeningControls />
              </section>
            </div>
          )}

          {tab === "furniture" && (
            <div className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search
                  size={14}
                  className="absolute top-1/2 left-3 -translate-y-1/2 text-white/40"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search furniture, lighting..."
                  className="w-full rounded-lg border border-white/15 bg-[#160e12] py-2 pr-3 pl-9 text-xs text-white placeholder:text-white/35 outline-none focus:border-[#BFD8EF]"
                />
              </div>

              {/* Canva-style Horizontal Scroll Category Chips */}
              <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setActiveCat("all")}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                    activeCat === "all"
                      ? "bg-[#f8be38] text-[#21151B]"
                      : "bg-white/[0.06] text-white/70 hover:bg-white/12 hover:text-white"
                  }`}
                >
                  All
                </button>
                {FURNITURE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCat(cat.id)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                      activeCat === cat.id
                        ? "bg-[#f8be38] text-[#21151B]"
                        : "bg-white/[0.06] text-white/70 hover:bg-white/12 hover:text-white"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Thumbnail Grid with 3D-Style Object Previews */}
              <div className="grid grid-cols-2 gap-2">
                {filteredFurniture.map((item) => (
                  <button
                    key={item.assetKey}
                    type="button"
                    draggable
                    onDragStart={(e) =>
                      setDragPayload(e, { kind: "furniture", item })
                    }
                    onClick={() => addFurnitureFromCatalog(item)}
                    title={`${item.name} (${item.width}×${item.depth}×${item.height} ft) — Drag into 2D/3D or click`}
                    className="group relative flex cursor-grab flex-col items-center rounded-lg border border-white/10 bg-white/[0.03] p-2 text-center transition hover:border-[#f8be38]/70 hover:bg-[#860239]/20 active:cursor-grabbing"
                  >
                    <GripVertical
                      size={11}
                      className="absolute top-1.5 right-1.5 text-white/20 group-hover:text-[#f8be38]"
                    />
                    <div className="mb-1.5 flex w-full items-center justify-center rounded-md bg-black/15 p-1">
                      <FurniturePreview3D item={item} />
                    </div>
                    <p className="w-full truncate text-[11px] font-medium text-white/90">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-[10px] text-white/45">
                      {item.width} × {item.depth} ft
                    </p>
                  </button>
                ))}
              </div>

              {/* Upload Custom 3D Model */}
              <div className="border-t border-white/10 pt-3">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#BFD8EF]/40 bg-[#BFD8EF]/[0.05] px-3 py-2.5 text-[11px] font-medium text-[#DCEBFA] transition hover:border-[#f8be38] hover:text-[#f8be38]">
                  <Upload size={14} />
                  <span>Upload GLB / GLTF</span>
                  <input
                    type="file"
                    accept=".glb,.gltf"
                    onChange={handleModelUpload}
                    className="hidden"
                  />
                </label>
                {uploadMsg && (
                  <p className="mt-1.5 text-center text-[11px] text-[#f8be38]">
                    {uploadMsg}
                  </p>
                )}
              </div>
            </div>
          )}

          {tab === "materials" && (
            <div className="space-y-4">
              <div>
                <h3 className="mb-2 text-[11px] font-semibold text-white/80">
                  Apply Finish To
                </h3>
                <div className="grid grid-cols-3 gap-1.5">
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
                      className={`rounded-md py-1.5 text-[11px] font-medium transition ${
                        matTarget === tgt.id
                          ? "bg-[#f8be38] text-[#21151B]"
                          : "bg-white/[0.05] text-white/65 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {tgt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Horizontal Scroll Material Category Chips */}
              <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setActiveMatCat("all")}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                    activeMatCat === "all"
                      ? "bg-[#f8be38] text-[#21151B]"
                      : "bg-white/[0.06] text-white/70 hover:bg-white/12 hover:text-white"
                  }`}
                >
                  All
                </button>
                {MATERIAL_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveMatCat(c.id)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                      activeMatCat === c.id
                        ? "bg-[#f8be38] text-[#21151B]"
                        : "bg-white/[0.06] text-white/70 hover:bg-white/12 hover:text-white"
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
                    title={`Drag onto canvas or click to apply ${mat.name}`}
                    onClick={() =>
                      applyMaterial(mat.id, mat.color, mat.roughness, mat.metalness)
                    }
                    className="group cursor-grab overflow-hidden rounded-lg border border-white/10 bg-white/[0.03] text-left transition hover:border-[#f8be38] active:cursor-grabbing"
                  >
                    <div
                      className="h-12 w-full border-b border-white/10"
                      style={{
                        background: mat.accentColor
                          ? `linear-gradient(135deg, ${mat.color} 55%, ${mat.accentColor})`
                          : mat.color,
                      }}
                    />
                    <div className="p-2">
                      <p className="truncate text-[11px] font-medium text-white/90">
                        {mat.name}
                      </p>
                      <p className="text-[10px] capitalize text-white/45">
                        {mat.category}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="border-t border-white/10 pt-3">
                <div className="mb-1.5 flex justify-between text-[11px] text-white/65">
                  <span>Texture Scale</span>
                  <span className="font-mono text-[#BFD8EF]">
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
            <div className="space-y-5">
              {/* Measurement Units */}
              <section>
                <h3 className="mb-2 text-[11px] font-semibold text-white/80">
                  Measurement Unit
                </h3>
                <div className="grid grid-cols-4 gap-1.5">
                  {(["ft", "in", "m", "cm"] as UnitSystem[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUnit(u)}
                      className={`rounded-md py-1.5 text-[11px] font-semibold uppercase transition ${
                        settings.unit === u
                          ? "bg-[#f8be38] text-[#21151B]"
                          : "bg-white/[0.05] text-white/65 hover:text-white"
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </section>

              {/* Grid & Precision */}
              <section className="space-y-2 border-t border-white/10 pt-4">
                <h3 className="text-[11px] font-semibold text-white/80">
                  Grid & Precision
                </h3>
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
                    className="flex w-full items-center justify-between rounded-md border border-white/10 bg-white/[0.025] px-3 py-2 text-xs text-white/85 transition hover:border-white/25"
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded ${
                        settings[opt.key]
                          ? "bg-[#f8be38] text-[#21151B]"
                          : "border border-white/25"
                      }`}
                    >
                      {settings[opt.key] && <Check size={11} />}
                    </span>
                  </button>
                ))}
              </section>

              {/* Lighting Mood */}
              <section className="space-y-3 border-t border-white/10 pt-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#f8be38]">
                  <Sun size={14} /> Lighting Mood
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["daylight", "golden", "evening", "night"] as const).map(
                    (preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setLightingPreset(preset)}
                        className={`rounded-md py-1.5 text-xs font-medium capitalize transition ${
                          settings.lightingPreset === preset
                            ? "bg-[#860239] text-[#DCEBFA]"
                            : "bg-white/[0.05] text-white/65 hover:text-white"
                        }`}
                      >
                        {preset}
                      </button>
                    )
                  )}
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px] text-white/60">
                    <span>Ambient</span>
                    <span className="font-mono">{settings.ambientIntensity.toFixed(2)}</span>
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
                  <div className="mb-1 flex justify-between text-[11px] text-white/60">
                    <span>Sunlight</span>
                    <span className="font-mono">{settings.directionalIntensity.toFixed(2)}</span>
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
                      name: `Ceiling Light ${settings.pointLights.length + 1}`,
                      x: (room?.x ?? 0) + (room?.width ?? 12) / 2,
                      y: (room?.y ?? 0) + (room?.height ?? 10) / 2,
                      z: (room?.ceilingHeight ?? 10) - 1,
                      intensity: 1,
                      color: "#ffe7c2",
                    })
                  }
                  className="flex w-full items-center justify-center gap-1.5 rounded-md border border-white/15 bg-white/[0.04] py-2 text-xs text-[#DCEBFA] transition hover:border-[#f8be38]"
                >
                  <Plus size={14} /> Add Ceiling Light
                </button>

                {settings.pointLights.map((pl) => (
                  <div
                    key={pl.id}
                    className="flex items-center justify-between rounded-md border border-white/10 bg-white/[0.02] px-3 py-2"
                  >
                    <span className="truncate text-xs text-white/80">{pl.name}</span>
                    <button
                      type="button"
                      onClick={() => deletePointLight(pl.id)}
                      className="text-white/40 hover:text-red-300"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </section>

              {/* Layers */}
              <section className="space-y-1.5 border-t border-white/10 pt-4">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#BFD8EF]">
                  <Layers size={13} /> Visibility Layers
                </div>
                {layerItems.map((layer) => (
                  <button
                    key={layer.key}
                    type="button"
                    onClick={() => toggleLayer(layer.key)}
                    className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-xs text-white/80 transition hover:bg-white/[0.05]"
                  >
                    <span>{layer.label}</span>
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        settings.layers[layer.key] ? "bg-[#67b3ff]" : "bg-white/20"
                      }`}
                    />
                  </button>
                ))}
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudioSidebar;
