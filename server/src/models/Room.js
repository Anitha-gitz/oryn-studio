import mongoose from "mongoose";

const openingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: { type: String, enum: ["door", "window"], required: true },
    wall: { type: String, enum: ["north", "south", "east", "west"], required: true },
    width: { type: Number, required: true },
    height: { type: Number, default: 7 },
    sillHeight: { type: Number, default: 0 },
    offset: { type: Number, required: true },
    swing: { type: String, enum: ["inward", "outward"], default: "inward" },
    frameColor: { type: String, default: "#4A3A35" },
    sharedWall: { type: Boolean, default: true },
  },
  { _id: false }
);

const placedFurnitureSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    assetKey: { type: String, default: "custom" },
    name: { type: String, required: true },
    category: { type: String, default: "living" },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    z: { type: Number, default: 0 },
    width: { type: Number, required: true },
    depth: { type: Number },
    height: { type: Number, default: 3 },
    elevationHeight: { type: Number, default: 3 },
    rotation: { type: Number, default: 0 },
    flipX: { type: Boolean, default: false },
    flipY: { type: Boolean, default: false },
    placement: { type: String, enum: ["indoor", "outdoor"], default: "indoor" },
    color: { type: String, default: "#B8A18E" },
    materialId: { type: String, default: "wood-oak" },
    roughness: { type: Number, default: 0.7 },
    metalness: { type: Number, default: 0.05 },
    shape: { type: String, default: "" },
    modelUrl: { type: String, default: "" },
    locked: { type: Boolean, default: false },
    visible: { type: Boolean, default: true },
    groupId: { type: String, default: null },
    layer: { type: String, default: "furniture" },
  },
  { _id: false }
);

export const roomSubSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    floorId: { type: String, default: "floor-ground" },
    name: { type: String, required: true },
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    width: { type: Number, required: true },
    length: { type: Number },
    height: { type: Number },
    ceilingHeight: { type: Number, default: 10 },
    unit: { type: String, default: "ft" },
    wallColor: { type: String, default: "#860239" },
    wallMaterialId: { type: String, default: "paint-maroon" },
    wallThickness: { type: Number, default: 6 },
    floorColor: { type: String, default: "#E8DCCB" },
    floorMaterialId: { type: String, default: "wood-oak" },
    ceilingColor: { type: String, default: "#F8F7F5" },
    doors: { type: [openingSchema], default: [] },
    windows: { type: [openingSchema], default: [] },
    furniture: { type: [placedFurnitureSchema], default: [] },
  },
  { _id: false }
);

const roomModelSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DesignProject",
      required: true,
      index: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    room: { type: roomSubSchema, required: true },
  },
  { timestamps: true }
);

roomModelSchema.index({ projectId: 1, ownerId: 1 });

export const Room = mongoose.model("Room", roomModelSchema);
