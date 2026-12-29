export type WallSide = "north" | "south" | "east" | "west";

export type UnitSystem = "ft" | "in" | "m" | "cm";

export type ViewMode = "2d" | "3d" | "split";

export type CameraPreset =
  | "perspective"
  | "top"
  | "front"
  | "side"
  | "walkthrough";

export type LightingPreset = "daylight" | "golden" | "evening" | "night";

export type RoofStyle = "none" | "flat" | "gable" | "hip" | "shed";

export interface Balcony {
  id: string;
  floorId: string;
  name: string;
  x: number; // ft world X
  y: number; // ft world Y (3D Z)
  width: number; // ft
  depth: number; // ft
  rotation: number; // degrees
  railingHeight: number; // ft
  floorColor: string;
  railingColor: string;
}

export type EditorTool =
  | "select"
  | "wall"
  | "room"
  | "floor"
  | "door"
  | "window"
  | "measure";

export type FurnitureCategory =
  | "living"
  | "bedroom"
  | "kitchen"
  | "bathroom"
  | "dining"
  | "lighting"
  | "electrical"
  | "decor"
  | "storage"
  | "pillars"
  | "people"
  | "parking"
  | "staircase";

export type MaterialCategory =
  | "wood"
  | "marble"
  | "granite"
  | "tiles"
  | "concrete"
  | "glass"
  | "metal"
  | "fabric"
  | "leather"
  | "paint"
  | "wallpaper";

export interface FurnitureCatalogItem {
  assetKey: string;
  name: string;
  category: FurnitureCategory;
  width: number; // feet (X)
  depth: number; // feet (2D Y / 3D Z)
  height: number; // feet (3D Y)
  defaultColor: string;
  defaultMaterialId: string;
  roughness: number;
  metalness: number;
  shape:
    | "sofa"
    | "armchair"
    | "table"
    | "coffee-table"
    | "chair"
    | "bed"
    | "wardrobe"
    | "cabinet"
    | "tv-unit"
    | "kitchen-counter"
    | "sink"
    | "hob"
    | "chimney"
    | "oven"
    | "fridge"
    | "bathtub"
    | "shower"
    | "vanity"
    | "mirror"
    | "toilet"
    | "toilet-wall-hung"
    | "toilet-one-piece"
    | "toilet-traditional"
    | "faucet"
    | "lamp-floor"
    | "lamp-table"
    | "chandelier"
    | "pendant-light"
    | "ceiling-light"
    | "spotlight"
    | "wall-light"
    | "led-strip"
    | "plant"
    | "rug"
    | "artwork"
    | "bookshelf"
    | "person-standing"
    | "person-walking"
    | "person-seated"
    | "person-lying"
    | "car-sedan"
    | "car-suv"
    | "motorcycle"
    | "parking-bay"
    | "stair-straight"
    | "stair-l"
    | "stair-u"
    | "stair-spiral"
    | "stair-floating"
    | "ceiling-fan"
    | "ac-split"
    | "ac-outdoor"
    | "switchboard"
    | "socket"
    | "window-blinds"
    | "curtains"
    | "window-screen"
    | "pillar-classical"
    | "pillar-modern"
    | "pillar-decorative"
    | "pillar-square"
    | "pillar-round"
    | "pillar-column";
  modelUrl?: string;
}

export interface FurnitureItem {
  id: string;
  assetKey: string;
  name: string;
  category: FurnitureCategory;
  x: number; // ft from room origin left
  y: number; // ft from room origin top (2D Y / 3D Z)
  z: number; // ft elevation above floor
  width: number; // ft
  height: number; // ft (2D footprint depth — kept named height for backward compat)
  elevationHeight: number; // ft (3D vertical height)
  rotation: number; // degrees
  flipX?: boolean;
  flipY?: boolean;
  placement?: "indoor" | "outdoor";
  color: string;
  materialId: string;
  roughness: number;
  metalness: number;
  shape?: FurnitureCatalogItem["shape"];
  modelUrl?: string;
  locked: boolean;
  visible: boolean;
  groupId: string | null;
  layer: keyof LayerVisibility;
}

export interface Door {
  id: string;
  type: "door";
  wall: WallSide;
  width: number;
  height: number;
  offset: number;
  swing: "inward" | "outward";
  frameColor?: string;
  sharedWall?: boolean;
}

export interface WindowOpening {
  id: string;
  type: "window";
  wall: WallSide;
  width: number;
  height: number;
  sillHeight: number;
  offset: number;
  frameColor?: string;
  sharedWall?: boolean;
}

export interface Room {
  id: string;
  floorId?: string;
  name: string;
  x: number; // ft world position
  y: number; // ft world position
  width: number; // ft
  height: number; // ft (length along Y / 3D Z)
  ceilingHeight: number; // ft
  unit: UnitSystem;
  wallColor: string;
  wallMaterialId: string;
  wallThickness: number; // inches
  floorColor: string;
  floorMaterialId: string;
  ceilingColor: string;
  doors: Door[];
  windows: WindowOpening[];
  furniture: FurnitureItem[];
}

export interface CustomWallOpening {
  id: string;
  type: "door" | "window";
  offset: number; // ft along wall from (x1, y1)
  width: number; // ft
  height: number; // ft
  sillHeight: number; // ft (0 for door)
  swing?: "inward" | "outward";
  frameColor?: string;
}

export interface CustomWall {
  id: string;
  floorId?: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickness: number; // inches
  height: number; // ft
  color: string;
  materialId: string;
  openings?: CustomWallOpening[];
}

export interface CustomFloor {
  id: string;
  floorId: string;
  name: string;
  x: number; // ft world X
  y: number; // ft world Y (3D Z)
  width: number; // ft
  height: number; // ft (depth along Y / 3D Z)
  thickness: number; // ft
  color: string;
  materialId: string;
}

export interface MeasurementAnnotation {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: string;
}

export interface PointLightConfig {
  id: string;
  name: string;
  x: number;
  y: number; // 2D Y -> 3D Z
  z: number; // elevation (3D Y)
  intensity: number;
  color: string;
}

export interface LayerVisibility {
  rooms: boolean;
  walls: boolean;
  openings: boolean;
  furniture: boolean;
  dimensions: boolean;
  lighting: boolean;
}

export interface MaterialPreset {
  id: string;
  name: string;
  category: MaterialCategory;
  color: string;
  roughness: number;
  metalness: number;
  pattern:
    | "solid"
    | "wood"
    | "marble"
    | "granite"
    | "tiles"
    | "concrete"
    | "glass"
    | "fabric"
    | "wallpaper";
  accentColor?: string;
  defaultScale?: number;
}

export interface ProjectSettings {
  unit: UnitSystem;
  gridSize: number; // ft
  snapToGrid: boolean;
  showGrid: boolean;
  showDimensions: boolean;
  showCeiling: boolean;
  roofStyle: RoofStyle;
  roofColor: string;
  roofHeight: number; // ft pitch/rise
  lightingPreset: LightingPreset;
  ambientIntensity: number;
  directionalIntensity: number;
  sunColor: string;
  pointLights: PointLightConfig[];
  layers: LayerVisibility;
  textureScale: number;
  textureRotation: number;
}

export interface BuildingFloor {
  id: string;
  name: string;
  level: number; // 0 = Ground, 1 = First, etc.
  elevationY: number; // vertical offset in feet
}

export interface ProjectSnapshot {
  projectName: string;
  floors?: BuildingFloor[];
  rooms: Room[];
  balconies?: Balcony[];
  customWalls: CustomWall[];
  customFloors?: CustomFloor[];
  annotations: MeasurementAnnotation[];
  settings: ProjectSettings;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface SavedProjectSummary {
  _id: string;
  name: string;
  description?: string;
  floors?: BuildingFloor[];
  rooms: Room[];
  balconies?: Balcony[];
  customWalls: CustomWall[];
  customFloors?: CustomFloor[];
  annotations: MeasurementAnnotation[];
  mergedWallPairs?: string[];
  separateWallPairs?: string[];
  settings: Partial<ProjectSettings>;
  isShared?: boolean;
  shareToken?: string;
  updatedAt?: string;
  lastSavedAt?: string;
}
