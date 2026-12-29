import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Balcony,
  BuildingFloor,
  CameraPreset,
  CustomFloor,
  CustomWall,
  CustomWallOpening,
  Door,
  EditorTool,
  FurnitureCatalogItem,
  FurnitureItem,
  LayerVisibility,
  LightingPreset,
  MeasurementAnnotation,
  PointLightConfig,
  ProjectSettings,
  ProjectSnapshot,
  Room,
  UnitSystem,
  ViewMode,
  WindowOpening,
} from "../types/design.types";

// Re-export commonly used types so existing imports continue working cleanly
export type {
  WallSide,
  FurnitureItem,
  FurnitureCategory,
  Door,
  WindowOpening,
  Room,
} from "../types/design.types";

const MAX_HISTORY = 40;

const defaultSettings: ProjectSettings = {
  unit: "ft",
  gridSize: 1,
  snapToGrid: true,
  showGrid: true,
  showDimensions: true,
  showCeiling: false,
  roofStyle: "none",
  roofColor: "#4A3C42",
  roofHeight: 4.5,
  lightingPreset: "daylight",
  ambientIntensity: 0.65,
  directionalIntensity: 1.4,
  sunColor: "#fff4e0",
  pointLights: [
    {
      id: "default-pendant-light",
      name: "Main Ceiling Light",
      x: 9,
      y: 7,
      z: 9.2,
      intensity: 1.2,
      color: "#ffe7c2",
    },
  ],
  layers: {
    rooms: true,
    walls: true,
    openings: true,
    furniture: true,
    dimensions: true,
    lighting: true,
  },
  textureScale: 1,
  textureRotation: 0,
};

const createStarterRoom = (): Room => {
  const roomId = "starter-living-room";
  return {
    id: roomId,
    floorId: "floor-ground",
    name: "Living Suite",
    x: 0,
    y: 0,
    width: 18,
    height: 14,
    ceilingHeight: 10,
    unit: "ft",
    wallColor: "#E9E3DB",
    wallMaterialId: "paint-cream",
    wallThickness: 6,
    floorColor: "#C4A47E",
    floorMaterialId: "wood-oak",
    ceilingColor: "#F8F7F5",
    doors: [
      {
        id: "starter-door-1",
        type: "door",
        wall: "south",
        width: 3.2,
        height: 7,
        offset: 2,
        swing: "inward",
        frameColor: "#5C4233",
      },
    ],
    windows: [
      {
        id: "starter-window-1",
        type: "window",
        wall: "north",
        width: 6,
        height: 4.5,
        sillHeight: 2.8,
        offset: 6,
        frameColor: "#3D3236",
      },
      {
        id: "starter-window-2",
        type: "window",
        wall: "east",
        width: 4.5,
        height: 4.5,
        sillHeight: 2.8,
        offset: 4.8,
        frameColor: "#3D3236",
      },
    ],
    furniture: [
      {
        id: "starter-rug-1",
        assetKey: "area-rug",
        name: "Woven Area Rug",
        category: "decor",
        x: 5,
        y: 3.8,
        z: 0,
        width: 8.5,
        height: 6,
        elevationHeight: 0.08,
        rotation: 0,
        color: "#CFC4B8",
        materialId: "fabric-linen",
        roughness: 0.95,
        metalness: 0,
        shape: "rug",
        locked: false,
        visible: true,
        groupId: null,
        layer: "furniture",
      },
      {
        id: "starter-sofa-1",
        assetKey: "sofa-3-seater",
        name: "Velvet 3-Seat Sofa",
        category: "living",
        x: 5.5,
        y: 2.6,
        z: 0,
        width: 7.5,
        height: 3.1,
        elevationHeight: 2.8,
        rotation: 0,
        color: "#7E3A54",
        materialId: "fabric-velvet",
        roughness: 0.85,
        metalness: 0.04,
        shape: "sofa",
        locked: false,
        visible: true,
        groupId: null,
        layer: "furniture",
      },
      {
        id: "starter-coffee-1",
        assetKey: "coffee-table-marble",
        name: "Marble Coffee Table",
        category: "living",
        x: 7.1,
        y: 6.4,
        z: 0,
        width: 4.2,
        height: 2.3,
        elevationHeight: 1.4,
        rotation: 0,
        color: "#F0EDE8",
        materialId: "marble-carrara",
        roughness: 0.22,
        metalness: 0.08,
        shape: "coffee-table",
        locked: false,
        visible: true,
        groupId: null,
        layer: "furniture",
      },
      {
        id: "starter-chair-1",
        assetKey: "armchair-accent",
        name: "Accent Armchair",
        category: "living",
        x: 2.4,
        y: 5.8,
        z: 0,
        width: 2.8,
        height: 2.8,
        elevationHeight: 2.9,
        rotation: 20,
        color: "#BFD8EF",
        materialId: "fabric-linen",
        roughness: 0.88,
        metalness: 0.02,
        shape: "armchair",
        locked: false,
        visible: true,
        groupId: null,
        layer: "furniture",
      },
      {
        id: "starter-tv-1",
        assetKey: "tv-console",
        name: "TV Media Unit",
        category: "living",
        x: 6.2,
        y: 11.8,
        z: 0,
        width: 6,
        height: 1.5,
        elevationHeight: 1.8,
        rotation: 0,
        color: "#6B4E37",
        materialId: "wood-walnut",
        roughness: 0.52,
        metalness: 0.06,
        shape: "tv-unit",
        locked: false,
        visible: true,
        groupId: null,
        layer: "furniture",
      },
      {
        id: "starter-lamp-1",
        assetKey: "floor-lamp",
        name: "Arc Floor Lamp",
        category: "lighting",
        x: 13.8,
        y: 2.6,
        z: 0,
        width: 1.4,
        height: 1.4,
        elevationHeight: 5.5,
        rotation: 0,
        color: "#F8BE38",
        materialId: "metal-brass",
        roughness: 0.25,
        metalness: 0.88,
        shape: "lamp-floor",
        locked: false,
        visible: true,
        groupId: null,
        layer: "lighting",
      },
      {
        id: "starter-plant-1",
        assetKey: "plant-fiddle",
        name: "Potted Indoor Plant",
        category: "decor",
        x: 1.3,
        y: 1.3,
        z: 0,
        width: 1.8,
        height: 1.8,
        elevationHeight: 4.2,
        rotation: 0,
        color: "#4A6B4A",
        materialId: "paint-sage",
        roughness: 0.82,
        metalness: 0.02,
        shape: "plant",
        locked: false,
        visible: true,
        groupId: null,
        layer: "furniture",
      },
    ],
  };
};

const snapshotFromState = (state: {
  projectName: string;
  rooms: Room[];
  customWalls: CustomWall[];
  customFloors: CustomFloor[];
  annotations: MeasurementAnnotation[];
  mergedWallPairs: string[];
  separateWallPairs: string[];
  pendingWallMerge: {
    roomAId: string;
    roomBId: string;
    roomAName: string;
    roomBName: string;
  } | null;
  settings: ProjectSettings;
}): ProjectSnapshot => ({
  projectName: state.projectName,
  rooms: JSON.parse(JSON.stringify(state.rooms)),
  customWalls: JSON.parse(JSON.stringify(state.customWalls)),
  customFloors: JSON.parse(JSON.stringify(state.customFloors)),
  annotations: JSON.parse(JSON.stringify(state.annotations)),
  settings: JSON.parse(JSON.stringify(state.settings)),
});

const getLightingPresetConfig = (
  preset: LightingPreset
): Pick<ProjectSettings, "lightingPreset" | "ambientIntensity" | "directionalIntensity" | "sunColor"> => {
  switch (preset) {
    case "golden":
      return {
        lightingPreset: "golden",
        ambientIntensity: 0.45,
        directionalIntensity: 1.6,
        sunColor: "#ffbe76",
      };
    case "evening":
      return {
        lightingPreset: "evening",
        ambientIntensity: 0.32,
        directionalIntensity: 0.55,
        sunColor: "#a2b5d6",
      };
    case "night":
      return {
        lightingPreset: "night",
        ambientIntensity: 0.2,
        directionalIntensity: 0.25,
        sunColor: "#5f749c",
      };
    default:
      return {
        lightingPreset: "daylight",
        ambientIntensity: 0.65,
        directionalIntensity: 1.4,
        sunColor: "#fff4e0",
      };
  }
};

const defaultFloors: BuildingFloor[] = [
  { id: "floor-ground", name: "Ground Floor", level: 0, elevationY: 0 },
];

const floorLabelForLevel = (level: number) =>
  level === 0
    ? "Ground Floor"
    : level === 1
      ? "First Floor"
      : level === 2
        ? "Second Floor"
        : level === 3
          ? "Third Floor"
          : `Floor ${level + 1}`;

interface EditorState {
  projectId: string | null;
  projectName: string;
  saveStatus: "saved" | "saving" | "unsaved" | "local";
  lastSavedAt: string | null;

  viewMode: ViewMode;
  theme: "dark" | "light";
  cameraPreset: CameraPreset;
  cameraLocked: boolean;
  cameraResetTrigger: number;
  zoom3DCommand: { dir: 1 | -1; seq: number } | null;
  transformMode: "translate" | "rotate" | "scale";
  editingObjectId3D: string | null;
  zoomSelectedTrigger: number;
  fitRoomTrigger: number;

  activeTool: EditorTool;
  selectedElementId: string | null;
  selectedElementIds: string[];
  activeRoomId: string | null;
  floors: BuildingFloor[];
  activeFloorId: string;
  showAllFloors3D: boolean;
  balconies: Balcony[];
  zoom: number;

  rooms: Room[];
  // Backward-compatible getter-like field kept synced with activeRoom
  room: Room | null;
  customWalls: CustomWall[];
  customFloors: CustomFloor[];
  annotations: MeasurementAnnotation[];
  mergedWallPairs: string[];
  separateWallPairs: string[];
  pendingWallMerge: {
    roomAId: string;
    roomBId: string;
    roomAName: string;
    roomBName: string;
  } | null;
  settings: ProjectSettings;

  clipboard: FurnitureItem[] | null;
  past: ProjectSnapshot[];
  future: ProjectSnapshot[];

  // Actions
  setProjectMeta: (meta: { id?: string | null; name?: string; saveStatus?: EditorState["saveStatus"]; lastSavedAt?: string | null }) => void;
  setProjectName: (name: string) => void;
  setViewMode: (mode: ViewMode) => void;
  toggleTheme: () => void;
  setCameraPreset: (preset: CameraPreset) => void;
  toggleCameraLocked: () => void;
  setCameraLocked: (locked: boolean) => void;
  triggerCameraReset: () => void;
  recenterBuilding: () => void;
  zoomCamera3D: (dir: 1 | -1) => void;
  setTransformMode: (mode: "translate" | "rotate" | "scale") => void;
  setEditingObjectId3D: (id: string | null) => void;
  triggerZoomSelected: () => void;
  triggerFitRoom: () => void;

  setActiveTool: (tool: EditorTool) => void;
  setSelectedElement: (id: string | null, additive?: boolean) => void;
  clearSelection: () => void;
  setActiveRoomId: (id: string) => void;
  setActiveFloorId: (id: string) => void;
  setShowAllFloors3D: (show: boolean) => void;
  addFloor: (name?: string) => void;
  renameFloor: (floorId: string, name: string) => void;
  deleteFloor: (floorId: string) => void;
  addBalcony: (balcony?: Partial<Omit<Balcony, "id">>) => void;
  updateBalcony: (id: string, updates: Partial<Omit<Balcony, "id">>) => void;
  deleteBalcony: (id: string) => void;
  setZoom: (zoom: number) => void;

  createRoom: (width: number, height: number, name?: string, offset?: { x: number; y: number }) => void;
  updateRoom: (updates: Partial<Room>, roomId?: string) => void;
  moveRoomBy: (roomId: string, dx: number, dy: number) => void;
  deleteRoom: (roomId: string) => void;

  addCustomWall: (wall: Omit<CustomWall, "id">) => void;
  updateCustomWall: (id: string, updates: Partial<Omit<CustomWall, "id">>) => void;
  deleteCustomWall: (id: string) => void;
  addCustomWallOpening: (wallId: string, opening: Omit<CustomWallOpening, "id">) => void;
  updateCustomWallOpening: (wallId: string, openingId: string, updates: Partial<Omit<CustomWallOpening, "id">>) => void;
  deleteCustomWallOpening: (wallId: string, openingId: string) => void;
  addCustomFloor: (floor: Omit<CustomFloor, "id">) => void;
  updateCustomFloor: (id: string, updates: Partial<Omit<CustomFloor, "id">>) => void;
  deleteCustomFloor: (id: string) => void;
  resolvePendingWallMerge: (merge: boolean) => void;
  checkForAdjacentWalls: (roomId: string) => void;

  addAnnotation: (annotation: Omit<MeasurementAnnotation, "id">) => void;
  deleteAnnotation: (id: string) => void;

  addDoor: (door: Omit<Door, "id" | "type" | "height"> & { height?: number }) => void;
  addWindow: (win: Omit<WindowOpening, "id" | "type" | "height" | "sillHeight"> & { height?: number; sillHeight?: number }) => void;
  updateOpening: (
    id: string,
    updates: {
      width?: number;
      height?: number;
      sillHeight?: number;
      offset?: number;
      swing?: "inward" | "outward";
      frameColor?: string;
      sharedWall?: boolean;
    }
  ) => void;
  deleteOpening: (id: string) => void;

  addFurniture: (item: Partial<FurnitureItem> & { name: string; category: FurnitureItem["category"]; width: number; height: number; x: number; y: number; color: string }) => void;
  addFurnitureFromCatalog: (catalog: FurnitureCatalogItem) => boolean;
  updateFurniture: (
    id: string,
    updates: Partial<Omit<FurnitureItem, "id">>,
    options?: { skipHistory?: boolean }
  ) => void;
  deleteFurniture: (id: string) => void;
  duplicateSelectedFurniture: () => void;
  copySelected: () => void;
  pasteClipboard: () => void;
  groupSelected: () => void;
  ungroupSelected: () => void;
  toggleLockSelected: () => void;
  toggleVisibility: (id: string) => void;

  updateSettings: (updates: Partial<ProjectSettings>) => void;
  setUnit: (unit: UnitSystem) => void;
  setLightingPreset: (preset: LightingPreset) => void;
  toggleLayer: (layer: keyof LayerVisibility) => void;
  addPointLight: (light: Omit<PointLightConfig, "id">) => void;
  updatePointLight: (id: string, updates: Partial<PointLightConfig>) => void;
  deletePointLight: (id: string) => void;

  undo: () => void;
  redo: () => void;
  loadProjectData: (data: Partial<ProjectSnapshot> & { id?: string | null }) => void;
  resetProject: (withStarter?: boolean) => void;
}

const syncActiveRoom = (rooms: Room[], activeRoomId: string | null): Room | null => {
  if (!rooms.length) return null;
  return rooms.find((r) => r.id === activeRoomId) ?? rooms[0];
};

const pushHistory = (state: EditorState) => ({
  past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshotFromState(state)],
  future: [],
  saveStatus: state.projectId ? ("unsaved" as const) : ("local" as const),
});

const initialStarter = createStarterRoom();

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => ({
      projectId: null,
      projectName: "Modern Living Suite",
      saveStatus: "local",
      lastSavedAt: null,

      viewMode: "split",
      theme: "dark",
      cameraPreset: "perspective",
      cameraLocked: false,
      cameraResetTrigger: 0,
      zoom3DCommand: null,
      transformMode: "translate",
      editingObjectId3D: null,
      zoomSelectedTrigger: 0,
      fitRoomTrigger: 0,

      activeTool: "select",
      selectedElementId: initialStarter.id,
      selectedElementIds: [initialStarter.id],
      activeRoomId: initialStarter.id,
      floors: defaultFloors,
      activeFloorId: "floor-ground",
      showAllFloors3D: true,
      balconies: [],
      zoom: 1,

      rooms: [initialStarter],
      room: initialStarter,
      customWalls: [],
      customFloors: [],
      annotations: [],
      mergedWallPairs: [],
      separateWallPairs: [],
      pendingWallMerge: null,
      settings: defaultSettings,

      clipboard: null,
      past: [],
      future: [],

      setProjectMeta: (meta) =>
        set((state) => ({
          projectId: meta.id !== undefined ? meta.id : state.projectId,
          projectName: meta.name !== undefined ? meta.name : state.projectName,
          saveStatus: meta.saveStatus ?? state.saveStatus,
          lastSavedAt: meta.lastSavedAt !== undefined ? meta.lastSavedAt : state.lastSavedAt,
        })),

      setProjectName: (name) =>
        set((state) => ({
          ...pushHistory(state),
          projectName: name,
        })),

      setViewMode: (viewMode) => set({ viewMode }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      setCameraPreset: (cameraPreset) => set({ cameraPreset }),
      toggleCameraLocked: () =>
        set((state) => ({ cameraLocked: !state.cameraLocked })),
      setCameraLocked: (cameraLocked) => set({ cameraLocked }),
      triggerCameraReset: () =>
        set((state) => ({
          cameraPreset: "perspective",
          cameraResetTrigger: state.cameraResetTrigger + 1,
        })),
      recenterBuilding: () =>
        set((state) => {
          if (!state.rooms.length) {
            return {
              zoom: 1,
              cameraPreset: "perspective",
              cameraResetTrigger: state.cameraResetTrigger + 1,
            };
          }
          const minX = Math.min(...state.rooms.map((r) => r.x));
          const minY = Math.min(...state.rooms.map((r) => r.y));
          const rooms = state.rooms.map((r) => ({
            ...r,
            x: Number((r.x - minX).toFixed(2)),
            y: Number((r.y - minY).toFixed(2)),
          }));
          return {
            rooms,
            room: syncActiveRoom(rooms, state.activeRoomId),
            zoom: 1,
            cameraPreset: "perspective",
            cameraResetTrigger: state.cameraResetTrigger + 1,
          };
        }),
      setTransformMode: (transformMode) => set({ transformMode }),
      setEditingObjectId3D: (editingObjectId3D) => set({ editingObjectId3D }),
      triggerZoomSelected: () =>
        set((state) => ({ zoomSelectedTrigger: state.zoomSelectedTrigger + 1 })),
      triggerFitRoom: () =>
        set((state) => ({ fitRoomTrigger: state.fitRoomTrigger + 1 })),
      zoomCamera3D: (dir) =>
        set((state) => ({
          zoom3DCommand: { dir, seq: (state.zoom3DCommand?.seq ?? 0) + 1 },
        })),

      setActiveTool: (activeTool) => set({ activeTool }),

      setSelectedElement: (id, additive = false) =>
        set((state) => {
          if (!id) {
            return { selectedElementId: null, selectedElementIds: [] };
          }
          if (additive) {
            const exists = state.selectedElementIds.includes(id);
            const nextIds = exists
              ? state.selectedElementIds.filter((x) => x !== id)
              : [...state.selectedElementIds, id];
            return {
              selectedElementIds: nextIds,
              selectedElementId: nextIds[nextIds.length - 1] ?? null,
            };
          }
          const matchingRoom = state.rooms.find(
            (r) =>
              r.id === id ||
              r.doors.some((d) => d.id === id) ||
              r.windows.some((w) => w.id === id) ||
              r.furniture.some((f) => f.id === id)
          );
          return {
            selectedElementId: id,
            selectedElementIds: [id],
            activeRoomId: matchingRoom ? matchingRoom.id : state.activeRoomId,
            room: matchingRoom ?? state.room,
          };
        }),

      clearSelection: () => set({ selectedElementId: null, selectedElementIds: [] }),

      setActiveRoomId: (id) =>
        set((state) => ({
          activeRoomId: id,
          room: syncActiveRoom(state.rooms, id),
          selectedElementId: id,
          selectedElementIds: [id],
        })),

      setActiveFloorId: (floorId) =>
        set((state) => {
          const floorRooms = state.rooms.filter(
            (r) => (r.floorId ?? "floor-ground") === floorId
          );
          const nextRoom = floorRooms[0] ?? state.room;
          return {
            activeFloorId: floorId,
            activeRoomId: nextRoom?.id ?? null,
            room: nextRoom ?? null,
            selectedElementId: nextRoom?.id ?? null,
            selectedElementIds: nextRoom ? [nextRoom.id] : [],
          };
        }),

      setShowAllFloors3D: (showAllFloors3D) => set({ showAllFloors3D }),

      addFloor: (name) =>
        set((state) => {
          const nextLevel =
            state.floors.length > 0
              ? Math.max(...state.floors.map((f) => f.level)) + 1
              : 0;
          const floorId = `floor-${crypto.randomUUID().slice(0, 8)}`;
          const newFloor: BuildingFloor = {
            id: floorId,
            name: name?.trim() || floorLabelForLevel(nextLevel),
            level: nextLevel,
            elevationY: nextLevel * 10,
          };
          const baseRoom = state.rooms.find(
            (r) => (r.floorId ?? "floor-ground") === state.activeFloorId
          ) ?? state.rooms[0];
          const starterForFloor: Room = {
            id: crypto.randomUUID(),
            floorId,
            name: `${newFloor.name} Suite`,
            x: baseRoom?.x ?? 0,
            y: baseRoom?.y ?? 0,
            width: baseRoom?.width ?? 16,
            height: baseRoom?.height ?? 12,
            ceilingHeight: 10,
            unit: state.settings.unit,
            wallColor: "#E9E3DB",
            wallMaterialId: "paint-cream",
            wallThickness: 6,
            floorColor: "#C4A47E",
            floorMaterialId: "wood-oak",
            ceilingColor: "#F8F7F5",
            doors: [],
            windows: [],
            furniture: [],
          };
          const rooms = [...state.rooms, starterForFloor];
          return {
            ...pushHistory(state),
            floors: [...state.floors, newFloor],
            activeFloorId: floorId,
            rooms,
            activeRoomId: starterForFloor.id,
            room: starterForFloor,
            selectedElementId: starterForFloor.id,
            selectedElementIds: [starterForFloor.id],
          };
        }),

      renameFloor: (floorId, name) =>
        set((state) => ({
          floors: state.floors.map((f) =>
            f.id === floorId ? { ...f, name: name.trim() || f.name } : f
          ),
          saveStatus: state.projectId ? "unsaved" : "local",
        })),

      deleteFloor: (floorId) =>
        set((state) => {
          if (state.floors.length <= 1) return state;
          const remaining = state.floors
            .filter((f) => f.id !== floorId)
            .map((f, idx) => ({ ...f, level: idx, elevationY: idx * 10 }));
          const rooms = state.rooms.filter(
            (r) => (r.floorId ?? "floor-ground") !== floorId
          );
          const nextFloorId = remaining[0].id;
          const nextRoom =
            rooms.find((r) => (r.floorId ?? "floor-ground") === nextFloorId) ??
            rooms[0] ??
            null;
          return {
            ...pushHistory(state),
            floors: remaining,
            activeFloorId: nextFloorId,
            rooms,
            balconies: state.balconies.filter((b) => b.floorId !== floorId),
            activeRoomId: nextRoom?.id ?? null,
            room: nextRoom,
            selectedElementId: nextRoom?.id ?? null,
            selectedElementIds: nextRoom ? [nextRoom.id] : [],
          };
        }),

      addBalcony: (partial) =>
        set((state) => {
          const baseRoom =
            state.rooms.find((r) => r.id === state.activeRoomId) ??
            state.rooms.find(
              (r) => (r.floorId ?? "floor-ground") === state.activeFloorId
            ) ??
            state.rooms[0];
          const w = partial?.width ?? 8;
          const d = partial?.depth ?? 4;
          const newBalcony: Balcony = {
            id: crypto.randomUUID(),
            floorId: partial?.floorId ?? state.activeFloorId,
            name: partial?.name ?? `Balcony ${state.balconies.length + 1}`,
            x: partial?.x ?? (baseRoom ? baseRoom.x + (baseRoom.width - w) / 2 : 0),
            y: partial?.y ?? (baseRoom ? baseRoom.y + baseRoom.height : 0),
            width: w,
            depth: d,
            rotation: partial?.rotation ?? 0,
            railingHeight: partial?.railingHeight ?? 3.4,
            floorColor: partial?.floorColor ?? "#CFC7BD",
            railingColor: partial?.railingColor ?? "#3D3236",
          };
          return {
            ...pushHistory(state),
            balconies: [...state.balconies, newBalcony],
            selectedElementId: newBalcony.id,
            selectedElementIds: [newBalcony.id],
          };
        }),

      updateBalcony: (id, updates) =>
        set((state) => ({
          ...pushHistory(state),
          balconies: state.balconies.map((b) =>
            b.id === id ? { ...b, ...updates } : b
          ),
        })),

      deleteBalcony: (id) =>
        set((state) => ({
          ...pushHistory(state),
          balconies: state.balconies.filter((b) => b.id !== id),
          selectedElementId:
            state.selectedElementId === id ? null : state.selectedElementId,
          selectedElementIds: state.selectedElementIds.filter((x) => x !== id),
        })),

      setZoom: (zoom) => set({ zoom: Math.min(2.5, Math.max(0.4, zoom)) }),

      createRoom: (width, height, name, offset) =>
        set((state) => {
          const index = state.rooms.length;
          const prevRight = state.rooms.reduce(
            (maxX, r) => Math.max(maxX, r.x + r.width),
            0
          );
          const newRoom: Room = {
            id: crypto.randomUUID(),
            floorId: state.activeFloorId,
            name: name?.trim() || (index === 0 ? "Living Room" : `Room ${index + 1}`),
            x: offset?.x ?? (index === 0 ? 0 : prevRight),
            y: offset?.y ?? 0,
            width,
            height,
            ceilingHeight: 10,
            unit: state.settings.unit,
            wallColor: "#E9E3DB",
            wallMaterialId: "paint-cream",
            wallThickness: 6,
            floorColor: "#C4A47E",
            floorMaterialId: "wood-oak",
            ceilingColor: "#F8F7F5",
            doors: [],
            windows: [],
            furniture: [],
          };
          const rooms = [...state.rooms, newRoom];
          return {
            ...pushHistory(state),
            rooms,
            activeRoomId: newRoom.id,
            room: newRoom,
            selectedElementId: newRoom.id,
            selectedElementIds: [newRoom.id],
          };
        }),

      updateRoom: (updates, roomId) =>
        set((state) => {
          const targetId = roomId ?? state.activeRoomId ?? state.room?.id;
          if (!targetId) return state;
          const rooms = state.rooms.map((r) =>
            r.id === targetId ? { ...r, ...updates } : r
          );
          return {
            ...pushHistory(state),
            rooms,
            room: syncActiveRoom(rooms, targetId),
          };
        }),

      moveRoomBy: (roomId, dx, dy) =>
        set((state) => {
          const rooms = state.rooms.map((r) =>
            r.id === roomId
              ? {
                  ...r,
                  x: Number((r.x + dx).toFixed(2)),
                  y: Number((r.y + dy).toFixed(2)),
                }
              : r
          );
          return {
            rooms,
            room: syncActiveRoom(rooms, state.activeRoomId ?? roomId),
            saveStatus: state.projectId ? "unsaved" : "local",
          };
        }),

      deleteRoom: (roomId) =>
        set((state) => {
          const rooms = state.rooms.filter((r) => r.id !== roomId);
          const nextActive = rooms[0]?.id ?? null;
          return {
            ...pushHistory(state),
            rooms,
            activeRoomId: nextActive,
            room: syncActiveRoom(rooms, nextActive),
            selectedElementId: nextActive,
            selectedElementIds: nextActive ? [nextActive] : [],
          };
        }),

      addCustomWall: (wall) =>
        set((state) => {
          const created: CustomWall = {
            floorId: state.activeFloorId,
            openings: [],
            ...wall,
            id: crypto.randomUUID(),
          };
          return {
            ...pushHistory(state),
            customWalls: [...state.customWalls, created],
            selectedElementId: created.id,
            selectedElementIds: [created.id],
          };
        }),

      updateCustomWall: (id, updates) =>
        set((state) => ({
          ...pushHistory(state),
          customWalls: state.customWalls.map((w) =>
            w.id === id ? { ...w, ...updates } : w
          ),
        })),

      deleteCustomWall: (id) =>
        set((state) => ({
          ...pushHistory(state),
          customWalls: state.customWalls.filter((w) => w.id !== id),
          selectedElementId:
            state.selectedElementId === id ? null : state.selectedElementId,
        })),

      addCustomWallOpening: (wallId, opening) =>
        set((state) => {
          const created: CustomWallOpening = {
            ...opening,
            id: crypto.randomUUID(),
          };
          return {
            ...pushHistory(state),
            customWalls: state.customWalls.map((w) =>
              w.id === wallId
                ? { ...w, openings: [...(w.openings ?? []), created] }
                : w
            ),
            selectedElementId: wallId,
            selectedElementIds: [wallId],
          };
        }),

      updateCustomWallOpening: (wallId, openingId, updates) =>
        set((state) => ({
          ...pushHistory(state),
          customWalls: state.customWalls.map((w) =>
            w.id === wallId
              ? {
                  ...w,
                  openings: (w.openings ?? []).map((o) =>
                    o.id === openingId ? { ...o, ...updates } : o
                  ),
                }
              : w
          ),
        })),

      deleteCustomWallOpening: (wallId, openingId) =>
        set((state) => ({
          ...pushHistory(state),
          customWalls: state.customWalls.map((w) =>
            w.id === wallId
              ? {
                  ...w,
                  openings: (w.openings ?? []).filter((o) => o.id !== openingId),
                }
              : w
          ),
        })),

      addCustomFloor: (floor) =>
        set((state) => {
          const created: CustomFloor = {
            ...floor,
            floorId: floor.floorId || state.activeFloorId,
            id: crypto.randomUUID(),
          };
          return {
            ...pushHistory(state),
            customFloors: [...state.customFloors, created],
            selectedElementId: created.id,
            selectedElementIds: [created.id],
          };
        }),

      updateCustomFloor: (id, updates) =>
        set((state) => ({
          ...pushHistory(state),
          customFloors: state.customFloors.map((f) =>
            f.id === id ? { ...f, ...updates } : f
          ),
        })),

      deleteCustomFloor: (id) =>
        set((state) => ({
          ...pushHistory(state),
          customFloors: state.customFloors.filter((f) => f.id !== id),
          selectedElementId:
            state.selectedElementId === id ? null : state.selectedElementId,
          selectedElementIds: state.selectedElementIds.filter((x) => x !== id),
        })),

      checkForAdjacentWalls: (roomId) => {
        const state = get();
        const target = state.rooms.find((r) => r.id === roomId);
        if (!target) return;
        const tol = 0.85;
        for (const other of state.rooms) {
          if (other.id === target.id) continue;
          if ((other.floorId ?? "floor-ground") !== (target.floorId ?? "floor-ground")) continue;
          const pairKey = [target.id, other.id].sort().join("|");
          if (
            state.mergedWallPairs.includes(pairKey) ||
            state.separateWallPairs.includes(pairKey)
          ) {
            continue;
          }
          const horizOverlap =
            Math.min(target.x + target.width, other.x + other.width) -
            Math.max(target.x, other.x);
          const vertOverlap =
            Math.min(target.y + target.height, other.y + other.height) -
            Math.max(target.y, other.y);
          const touchVertical =
            (Math.abs(target.x + target.width - other.x) <= tol ||
              Math.abs(target.x - (other.x + other.width)) <= tol) &&
            vertOverlap > 0.5;
          const touchHorizontal =
            (Math.abs(target.y + target.height - other.y) <= tol ||
              Math.abs(target.y - (other.y + other.height)) <= tol) &&
            horizOverlap > 0.5;
          if (touchVertical || touchHorizontal) {
            set({
              pendingWallMerge: {
                roomAId: target.id,
                roomBId: other.id,
                roomAName: target.name,
                roomBName: other.name,
              },
            });
            return;
          }
        }
      },

      resolvePendingWallMerge: (merge) =>
        set((state) => {
          const pending = state.pendingWallMerge;
          if (!pending) return state;
          const pairKey = [pending.roomAId, pending.roomBId].sort().join("|");
          return {
            pendingWallMerge: null,
            mergedWallPairs: merge
              ? Array.from(new Set([...state.mergedWallPairs, pairKey]))
              : state.mergedWallPairs.filter((p) => p !== pairKey),
            separateWallPairs: !merge
              ? Array.from(new Set([...state.separateWallPairs, pairKey]))
              : state.separateWallPairs.filter((p) => p !== pairKey),
          };
        }),

      addAnnotation: (annotation) =>
        set((state) => ({
          ...pushHistory(state),
          annotations: [
            ...state.annotations,
            { ...annotation, id: crypto.randomUUID() },
          ],
        })),

      deleteAnnotation: (id) =>
        set((state) => ({
          ...pushHistory(state),
          annotations: state.annotations.filter((a) => a.id !== id),
        })),

      addDoor: (door) =>
        set((state) => {
          const target = syncActiveRoom(state.rooms, state.activeRoomId);
          if (!target) return state;
          const newDoor: Door = {
            ...door,
            height: door.height ?? 7,
            id: crypto.randomUUID(),
            type: "door",
          };
          const rooms = state.rooms.map((r) =>
            r.id === target.id ? { ...r, doors: [...r.doors, newDoor] } : r
          );
          return {
            ...pushHistory(state),
            rooms,
            room: syncActiveRoom(rooms, target.id),
            selectedElementId: newDoor.id,
            selectedElementIds: [newDoor.id],
          };
        }),

      addWindow: (win) =>
        set((state) => {
          const target = syncActiveRoom(state.rooms, state.activeRoomId);
          if (!target) return state;
          const newWindow: WindowOpening = {
            ...win,
            height: win.height ?? 4.5,
            sillHeight: win.sillHeight ?? 2.8,
            id: crypto.randomUUID(),
            type: "window",
          };
          const rooms = state.rooms.map((r) =>
            r.id === target.id ? { ...r, windows: [...r.windows, newWindow] } : r
          );
          return {
            ...pushHistory(state),
            rooms,
            room: syncActiveRoom(rooms, target.id),
            selectedElementId: newWindow.id,
            selectedElementIds: [newWindow.id],
          };
        }),

      updateOpening: (id, updates) =>
        set((state) => {
          const rooms = state.rooms.map((r) => ({
            ...r,
            doors: r.doors.map((d) =>
              d.id === id ? { ...d, ...(updates as Partial<Door>) } : d
            ),
            windows: r.windows.map((w) =>
              w.id === id ? { ...w, ...(updates as Partial<WindowOpening>) } : w
            ),
          }));
          return {
            ...pushHistory(state),
            rooms,
            room: syncActiveRoom(rooms, state.activeRoomId),
          };
        }),

      deleteOpening: (id) =>
        set((state) => {
          const rooms = state.rooms.map((r) => ({
            ...r,
            doors: r.doors.filter((d) => d.id !== id),
            windows: r.windows.filter((w) => w.id !== id),
          }));
          return {
            ...pushHistory(state),
            rooms,
            room: syncActiveRoom(rooms, state.activeRoomId),
            selectedElementId:
              state.selectedElementId === id ? null : state.selectedElementId,
            selectedElementIds: state.selectedElementIds.filter((x) => x !== id),
          };
        }),

      addFurniture: (item) =>
        set((state) => {
          const target = syncActiveRoom(state.rooms, state.activeRoomId);
          if (!target) return state;
          const furniture: FurnitureItem = {
            assetKey: item.assetKey ?? "custom",
            z: item.z ?? 0,
            elevationHeight: item.elevationHeight ?? 2.6,
            rotation: item.rotation ?? 0,
            materialId: item.materialId ?? "wood-oak",
            roughness: item.roughness ?? 0.65,
            metalness: item.metalness ?? 0.05,
            shape: item.shape,
            modelUrl: item.modelUrl,
            locked: item.locked ?? false,
            visible: item.visible ?? true,
            groupId: item.groupId ?? null,
            layer: item.layer ?? (item.category === "lighting" ? "lighting" : "furniture"),
            ...item,
            id: crypto.randomUUID(),
          };
          const rooms = state.rooms.map((r) =>
            r.id === target.id
              ? { ...r, furniture: [...r.furniture, furniture] }
              : r
          );
          return {
            ...pushHistory(state),
            rooms,
            room: syncActiveRoom(rooms, target.id),
            selectedElementId: furniture.id,
            selectedElementIds: [furniture.id],
          };
        }),

      addFurnitureFromCatalog: (catalog) => {
        const state = get();
        const activeFloorRooms = state.rooms.filter(
          (r) => (r.floorId ?? "floor-ground") === state.activeFloorId
        );
        const target =
          activeFloorRooms.find((r) => r.id === state.activeRoomId) ??
          activeFloorRooms[0] ??
          syncActiveRoom(state.rooms, state.activeRoomId);
        if (!target) return false;

        // Place directly onto a selected balcony on the active floor
        const selectedBalcony = state.balconies.find(
          (b) =>
            b.id === state.selectedElementId &&
            (b.floorId ?? "floor-ground") === state.activeFloorId
        );
        if (selectedBalcony && catalog.category !== "parking") {
          const bx = selectedBalcony.x + (selectedBalcony.width - catalog.width) / 2 - target.x;
          const by = selectedBalcony.y + (selectedBalcony.depth - catalog.depth) / 2 - target.y;
          set({ activeRoomId: target.id, room: target });
          get().addFurniture({
            assetKey: catalog.assetKey,
            name: catalog.name,
            category: catalog.category,
            x: Number(bx.toFixed(2)),
            y: Number(by.toFixed(2)),
            z: 0,
            width: catalog.width,
            height: catalog.depth,
            elevationHeight: catalog.height,
            rotation: 0,
            color: catalog.defaultColor,
            materialId: catalog.defaultMaterialId,
            roughness: catalog.roughness,
            metalness: catalog.metalness,
            shape: catalog.shape,
            modelUrl: catalog.modelUrl,
            locked: false,
            visible: true,
            groupId: null,
            layer: catalog.category === "lighting" ? "lighting" : "furniture",
          });
          return true;
        }

        // Ensure activeRoomId matches the target room on the active floor
        if (state.activeRoomId !== target.id) {
          set({ activeRoomId: target.id, room: target });
        }

        // Place car parking / garage outdoor elements OUTSIDE the house footprint
        if (catalog.category === "parking") {
          const existingParking = target.furniture.filter(
            (f) => f.category === "parking"
          );
          const slotOffset = existingParking.length * (catalog.width + 2.5);
          const outsideX = Number((target.width + 2.5 + slotOffset).toFixed(2));
          const outsideY = Number(
            Math.max(0, (target.height - catalog.depth) / 2).toFixed(2)
          );
          get().addFurniture({
            assetKey: catalog.assetKey,
            name: catalog.name,
            category: catalog.category,
            x: outsideX,
            y: outsideY,
            z: 0,
            width: catalog.width,
            height: catalog.depth,
            elevationHeight: catalog.height,
            rotation: 0,
            color: catalog.defaultColor,
            materialId: catalog.defaultMaterialId,
            roughness: catalog.roughness,
            metalness: catalog.metalness,
            shape: catalog.shape,
            modelUrl: catalog.modelUrl,
            locked: false,
            visible: true,
            groupId: null,
            layer: "furniture",
          });
          return true;
        }

        const width = Math.min(catalog.width, target.width - 0.4);
        const depth = Math.min(catalog.depth, target.height - 0.4);
        const gap = 0.4;
        const margin = 0.5;
        let placement: { x: number; y: number } | null = null;

        outer: for (let y = margin; y <= target.height - depth - margin; y += 0.5) {
          for (let x = margin; x <= target.width - width - margin; x += 0.5) {
            const overlaps = target.furniture.some((ex) => {
              if (ex.shape === "rug") return false;
              return (
                x < ex.x + ex.width + gap &&
                x + width + gap > ex.x &&
                y < ex.y + ex.height + gap &&
                y + depth + gap > ex.y
              );
            });
            if (!overlaps) {
              placement = { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
              break outer;
            }
          }
        }

        if (!placement) {
          placement = {
            x: Number(Math.max(0.2, (target.width - width) / 2).toFixed(2)),
            y: Number(Math.max(0.2, (target.height - depth) / 2).toFixed(2)),
          };
        }

        get().addFurniture({
          assetKey: catalog.assetKey,
          name: catalog.name,
          category: catalog.category,
          x: placement.x,
          y: placement.y,
          z: catalog.shape === "chandelier" ? target.ceilingHeight - catalog.height - 0.5 : 0,
          width,
          height: depth,
          elevationHeight: catalog.height,
          rotation: 0,
          color: catalog.defaultColor,
          materialId: catalog.defaultMaterialId,
          roughness: catalog.roughness,
          metalness: catalog.metalness,
          shape: catalog.shape,
          modelUrl: catalog.modelUrl,
          locked: false,
          visible: true,
          groupId: null,
          layer: catalog.category === "lighting" ? "lighting" : "furniture",
        });

        return true;
      },

      updateFurniture: (id, updates, options) =>
        set((state) => {
          const rooms = state.rooms.map((r) => ({
            ...r,
            furniture: r.furniture.map((item) =>
              item.id === id ? { ...item, ...updates } : item
            ),
          }));
          if (options?.skipHistory) {
            return {
              rooms,
              room: syncActiveRoom(rooms, state.activeRoomId),
              saveStatus: state.projectId ? ("unsaved" as const) : ("local" as const),
            };
          }
          return {
            ...pushHistory(state),
            rooms,
            room: syncActiveRoom(rooms, state.activeRoomId),
          };
        }),

      deleteFurniture: (id) =>
        set((state) => {
          const rooms = state.rooms.map((r) => ({
            ...r,
            furniture: r.furniture.filter((item) => item.id !== id),
          }));
          return {
            ...pushHistory(state),
            rooms,
            room: syncActiveRoom(rooms, state.activeRoomId),
            selectedElementId:
              state.selectedElementId === id ? null : state.selectedElementId,
            selectedElementIds: state.selectedElementIds.filter((x) => x !== id),
          };
        }),

      duplicateSelectedFurniture: () => {
        const state = get();
        const ids = state.selectedElementIds.length
          ? state.selectedElementIds
          : state.selectedElementId
            ? [state.selectedElementId]
            : [];
        if (!ids.length) return;

        const targetRoom = syncActiveRoom(state.rooms, state.activeRoomId);
        if (!targetRoom) return;

        const clones: FurnitureItem[] = [];
        state.rooms.forEach((r) => {
          r.furniture.forEach((f) => {
            if (ids.includes(f.id)) {
              clones.push({
                ...f,
                id: crypto.randomUUID(),
                x: Math.min(Math.max(0.2, r.width - f.width), Number((f.x + 1).toFixed(2))),
                y: Math.min(Math.max(0.2, r.height - f.height), Number((f.y + 1).toFixed(2))),
                locked: false,
              });
            }
          });
        });
        if (!clones.length) return;

        set((prev) => {
          const rooms = prev.rooms.map((r) =>
            r.id === targetRoom.id
              ? { ...r, furniture: [...r.furniture, ...clones] }
              : r
          );
          return {
            ...pushHistory(prev),
            rooms,
            room: syncActiveRoom(rooms, targetRoom.id),
            selectedElementId: clones[clones.length - 1].id,
            selectedElementIds: clones.map((c) => c.id),
          };
        });
      },

      copySelected: () => {
        const state = get();
        const ids = state.selectedElementIds;
        const items: FurnitureItem[] = [];
        state.rooms.forEach((r) =>
          r.furniture.forEach((f) => {
            if (ids.includes(f.id)) items.push(JSON.parse(JSON.stringify(f)));
          })
        );
        if (items.length) set({ clipboard: items });
      },

      pasteClipboard: () => {
        const state = get();
        if (!state.clipboard?.length) return;
        const target = syncActiveRoom(state.rooms, state.activeRoomId);
        if (!target) return;
        const pasted = state.clipboard.map((f) => ({
          ...f,
          id: crypto.randomUUID(),
          x: Math.min(Math.max(0.2, target.width - f.width), f.x + 1),
          y: Math.min(Math.max(0.2, target.height - f.height), f.y + 1),
        }));
        set((prev) => {
          const rooms = prev.rooms.map((r) =>
            r.id === target.id ? { ...r, furniture: [...r.furniture, ...pasted] } : r
          );
          return {
            ...pushHistory(prev),
            rooms,
            room: syncActiveRoom(rooms, target.id),
            selectedElementId: pasted[pasted.length - 1].id,
            selectedElementIds: pasted.map((p) => p.id),
          };
        });
      },

      groupSelected: () => {
        const state = get();
        if (state.selectedElementIds.length < 2) return;
        const groupId = `grp-${crypto.randomUUID().slice(0, 8)}`;
        set((prev) => {
          const rooms = prev.rooms.map((r) => ({
            ...r,
            furniture: r.furniture.map((f) =>
              prev.selectedElementIds.includes(f.id) ? { ...f, groupId } : f
            ),
          }));
          return {
            ...pushHistory(prev),
            rooms,
            room: syncActiveRoom(rooms, prev.activeRoomId),
          };
        });
      },

      ungroupSelected: () =>
        set((prev) => {
          const rooms = prev.rooms.map((r) => ({
            ...r,
            furniture: r.furniture.map((f) =>
              prev.selectedElementIds.includes(f.id) ? { ...f, groupId: null } : f
            ),
          }));
          return {
            ...pushHistory(prev),
            rooms,
            room: syncActiveRoom(rooms, prev.activeRoomId),
          };
        }),

      toggleLockSelected: () =>
        set((prev) => {
          const rooms = prev.rooms.map((r) => ({
            ...r,
            furniture: r.furniture.map((f) =>
              prev.selectedElementIds.includes(f.id) ? { ...f, locked: !f.locked } : f
            ),
          }));
          return {
            ...pushHistory(prev),
            rooms,
            room: syncActiveRoom(rooms, prev.activeRoomId),
          };
        }),

      toggleVisibility: (id) =>
        set((prev) => {
          const rooms = prev.rooms.map((r) => ({
            ...r,
            furniture: r.furniture.map((f) =>
              f.id === id ? { ...f, visible: !f.visible } : f
            ),
          }));
          return {
            ...pushHistory(prev),
            rooms,
            room: syncActiveRoom(rooms, prev.activeRoomId),
          };
        }),

      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
          saveStatus: state.projectId ? "unsaved" : "local",
        })),

      setUnit: (unit) =>
        set((state) => ({
          settings: { ...state.settings, unit },
        })),

      setLightingPreset: (preset) =>
        set((state) => ({
          settings: {
            ...state.settings,
            ...getLightingPresetConfig(preset),
          },
        })),

      toggleLayer: (layer) =>
        set((state) => ({
          settings: {
            ...state.settings,
            layers: {
              ...state.settings.layers,
              [layer]: !state.settings.layers[layer],
            },
          },
        })),

      addPointLight: (light) =>
        set((state) => ({
          settings: {
            ...state.settings,
            pointLights: [
              ...state.settings.pointLights,
              { ...light, id: crypto.randomUUID() },
            ],
          },
        })),

      updatePointLight: (id, updates) =>
        set((state) => ({
          settings: {
            ...state.settings,
            pointLights: state.settings.pointLights.map((pl) =>
              pl.id === id ? { ...pl, ...updates } : pl
            ),
          },
        })),

      deletePointLight: (id) =>
        set((state) => ({
          settings: {
            ...state.settings,
            pointLights: state.settings.pointLights.filter((pl) => pl.id !== id),
          },
        })),

      undo: () =>
        set((state) => {
          if (!state.past.length) return state;
          const previous = state.past[state.past.length - 1];
          const currentSnap = snapshotFromState(state);
          const nextActive = previous.rooms[0]?.id ?? null;
          return {
            projectName: previous.projectName,
            rooms: previous.rooms,
            room: syncActiveRoom(previous.rooms, state.activeRoomId) ?? previous.rooms[0] ?? null,
            activeRoomId: previous.rooms.some((r) => r.id === state.activeRoomId)
              ? state.activeRoomId
              : nextActive,
            customWalls: previous.customWalls,
            customFloors: previous.customFloors ?? state.customFloors,
            annotations: previous.annotations,
            settings: previous.settings,
            past: state.past.slice(0, -1),
            future: [currentSnap, ...state.future.slice(0, MAX_HISTORY - 1)],
          };
        }),

      redo: () =>
        set((state) => {
          if (!state.future.length) return state;
          const next = state.future[0];
          const currentSnap = snapshotFromState(state);
          return {
            projectName: next.projectName,
            rooms: next.rooms,
            room: syncActiveRoom(next.rooms, state.activeRoomId) ?? next.rooms[0] ?? null,
            customWalls: next.customWalls,
            customFloors: next.customFloors ?? state.customFloors,
            annotations: next.annotations,
            settings: next.settings,
            past: [...state.past.slice(-(MAX_HISTORY - 1)), currentSnap],
            future: state.future.slice(1),
          };
        }),

      loadProjectData: (data) =>
        set((state) => {
          const rooms = data.rooms?.length ? data.rooms : state.rooms;
          const floors = data.floors?.length ? data.floors : defaultFloors;
          const activeFloorId = floors[0]?.id ?? "floor-ground";
          const activeId = rooms[0]?.id ?? null;
          return {
            projectId: data.id !== undefined ? data.id : state.projectId,
            projectName: data.projectName ?? state.projectName,
            floors,
            activeFloorId,
            rooms,
            room: syncActiveRoom(rooms, activeId),
            activeRoomId: activeId,
            balconies: data.balconies ?? [],
            customWalls: data.customWalls ?? [],
            customFloors: data.customFloors ?? [],
            annotations: data.annotations ?? [],
            mergedWallPairs: (data as { mergedWallPairs?: string[] }).mergedWallPairs ?? [],
            separateWallPairs: (data as { separateWallPairs?: string[] }).separateWallPairs ?? [],
            settings: data.settings
              ? { ...defaultSettings, ...data.settings }
              : state.settings,
            past: [],
            future: [],
            selectedElementId: activeId,
            selectedElementIds: activeId ? [activeId] : [],
            saveStatus: data.id ? "saved" : "local",
          };
        }),

      resetProject: (withStarter = false) => {
        const starter = withStarter ? createStarterRoom() : null;
        set({
          projectId: null,
          projectName: withStarter ? "Modern Living Suite" : "Untitled Project",
          saveStatus: "local",
          lastSavedAt: null,
          activeTool: "select",
          selectedElementId: starter?.id ?? null,
          selectedElementIds: starter ? [starter.id] : [],
          activeRoomId: starter?.id ?? null,
          zoom: 1,
          rooms: starter ? [starter] : [],
          room: starter,
          floors: starter ? defaultFloors : [],
          activeFloorId: starter ? "floor-ground" : "",
          balconies: [],
          customWalls: [],
          customFloors: [],
          annotations: [],
          mergedWallPairs: [],
          separateWallPairs: [],
          pendingWallMerge: null,
          settings: defaultSettings,
          past: [],
          future: [],
        });
      },
    }),
    {
      name: "oryn-design-studio-project-v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        projectId: state.projectId,
        projectName: state.projectName,
        rooms: state.rooms,
        room: state.room,
        activeRoomId: state.activeRoomId,
        floors: state.floors,
        activeFloorId: state.activeFloorId,
        showAllFloors3D: state.showAllFloors3D,
        balconies: state.balconies,
        customWalls: state.customWalls,
        customFloors: state.customFloors,
        mergedWallPairs: state.mergedWallPairs,
        separateWallPairs: state.separateWallPairs,
        annotations: state.annotations,
        settings: state.settings,
        viewMode: state.viewMode,
        theme: state.theme,
      }),
    }
  )
);
