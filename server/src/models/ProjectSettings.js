import mongoose from "mongoose";

export const projectSettingsSubSchema = new mongoose.Schema(
  {
    unit: { type: String, enum: ["ft", "in", "m", "cm"], default: "ft" },
    gridSize: { type: Number, default: 1 },
    snapToGrid: { type: Boolean, default: true },
    showGrid: { type: Boolean, default: true },
    showDimensions: { type: Boolean, default: true },
    showCeiling: { type: Boolean, default: false },
    lightingPreset: {
      type: String,
      enum: ["daylight", "golden", "evening", "night"],
      default: "daylight",
    },
    ambientIntensity: { type: Number, default: 0.55 },
    directionalIntensity: { type: Number, default: 1.35 },
    sunColor: { type: String, default: "#fff5e4" },
    pointLights: {
      type: [
        {
          id: String,
          x: Number,
          y: Number,
          z: Number,
          intensity: Number,
          color: String,
        },
      ],
      default: [],
    },
    layers: {
      type: mongoose.Schema.Types.Mixed,
      default: {
        rooms: true,
        walls: true,
        openings: true,
        furniture: true,
        dimensions: true,
        lighting: true,
      },
    },
  },
  { _id: false }
);

const projectSettingsModelSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DesignProject",
      unique: true,
      required: true,
    },
    settings: { type: projectSettingsSubSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export const ProjectSettings = mongoose.model(
  "ProjectSettings",
  projectSettingsModelSchema
);
