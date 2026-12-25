import mongoose from "mongoose";
import { roomSubSchema } from "./Room.js";
import { projectSettingsSubSchema } from "./ProjectSettings.js";

const customWallSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    x1: { type: Number, required: true },
    y1: { type: Number, required: true },
    x2: { type: Number, required: true },
    y2: { type: Number, required: true },
    thickness: { type: Number, default: 6 },
    height: { type: Number, default: 10 },
    color: { type: String, default: "#860239" },
    materialId: { type: String, default: "paint-maroon" },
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
    rooms: {
      type: [roomSubSchema],
      default: [],
    },
    customWalls: {
      type: [customWallSchema],
      default: [],
    },
    annotations: {
      type: [annotationSchema],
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
