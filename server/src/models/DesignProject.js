import mongoose from "mongoose";
import { roomSubSchema } from "./Room.js";
import { projectSettingsSubSchema } from "./ProjectSettings.js";

const customWallOpeningSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: { type: String, enum: ["door", "window"], required: true },
    offset: { type: Number, default: 1 },
    width: { type: Number, default: 3 },
    height: { type: Number, default: 7 },
    sillHeight: { type: Number, default: 0 },
    swing: { type: String, enum: ["inward", "outward"], default: "inward" },
    frameColor: { type: String, default: "#5C4233" },
  },
  { _id: false }
);

const customWallSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    floorId: { type: String, default: "floor-ground" },
    x1: { type: Number, required: true },
    y1: { type: Number, required: true },
    x2: { type: Number, required: true },
    y2: { type: Number, required: true },
    thickness: { type: Number, default: 6 },
    height: { type: Number, default: 10 },
    color: { type: String, default: "#860239" },
    materialId: { type: String, default: "paint-maroon" },
    openings: { type: [customWallOpeningSchema], default: [] },
  },
  { _id: false }
);

const customFloorSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    floorId: { type: String, default: "floor-ground" },
    name: { type: String, default: "Floor Slab" },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    thickness: { type: Number, default: 0.4 },
    color: { type: String, default: "#C9BFB2" },
    materialId: { type: String, default: "concrete-smooth" },
  },
  { _id: false }
);

const annotationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    x1: { type: Number, required: true },
    y1: { type: Number, required: true },
    x2: { type: Number, required: true },
    y2: { type: Number, required: true },
    label: { type: String, default: "" },
  },
  { _id: false }
);

const floorSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    level: { type: Number, default: 0 },
    elevationY: { type: Number, default: 0 },
  },
  { _id: false }
);

const balconySchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    floorId: { type: String, default: "floor-ground" },
    name: { type: String, default: "Balcony" },
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    width: { type: Number, default: 8 },
    depth: { type: Number, default: 4 },
    rotation: { type: Number, default: 0 },
    railingHeight: { type: Number, default: 3.4 },
    floorColor: { type: String, default: "#CFC7BD" },
    railingColor: { type: String, default: "#3D3236" },
  },
  { _id: false }
);

const designProjectSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      default: "Untitled Project",
    },
    description: {
      type: String,
      default: "",
      maxlength: 500,
    },
    shareToken: {
      type: String,
      unique: true,
      sparse: true,
    },
    isShared: {
      type: Boolean,
      default: false,
    },
    floors: {
      type: [floorSchema],
      default: () => [{ id: "floor-ground", name: "Ground Floor", level: 0, elevationY: 0 }],
    },
    rooms: {
      type: [roomSubSchema],
      default: [],
    },
    balconies: {
      type: [balconySchema],
      default: [],
    },
    customWalls: {
      type: [customWallSchema],
      default: [],
    },
    customFloors: {
      type: [customFloorSchema],
      default: [],
    },
    annotations: {
      type: [annotationSchema],
      default: [],
    },
    mergedWallPairs: {
      type: [String],
      default: [],
    },
    separateWallPairs: {
      type: [String],
      default: [],
    },
    settings: {
      type: projectSettingsSubSchema,
      default: () => ({}),
    },
    thumbnailUrl: {
      type: String,
      default: "",
    },
    lastSavedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const DesignProject = mongoose.model("DesignProject", designProjectSchema);
