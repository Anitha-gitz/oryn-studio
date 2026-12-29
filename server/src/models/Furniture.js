import mongoose from "mongoose";

const furnitureSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DesignProject",
      default: null,
      index: true,
    },
    roomId: { type: String, default: "" },
    itemId: { type: String, default: "" },
    assetKey: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        "living",
        "bedroom",
        "kitchen",
        "bathroom",
        "dining",
        "lighting",
        "electrical",
        "decor",
        "storage",
        "pillars",
        "people",
        "parking",
        "staircase",
      ],
      required: true,
    },
    width: { type: Number, required: true },
    depth: { type: Number, required: true },
    height: { type: Number, required: true },
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    z: { type: Number, default: 0 },
    rotation: { type: Number, default: 0 },
    defaultColor: { type: String, default: "#B8A18E" },
    materialId: { type: String, default: "" },
    shape: { type: String, default: "" },
    modelUrl: { type: String, default: "" },
    thumbnailUrl: { type: String, default: "" },
    isCustom: { type: Boolean, default: false },
  },
  { timestamps: true }
);

furnitureSchema.index({ projectId: 1, ownerId: 1 });

export const Furniture = mongoose.model("Furniture", furnitureSchema);
