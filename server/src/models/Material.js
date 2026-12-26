import mongoose from "mongoose";

const materialSchema = new mongoose.Schema(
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
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        "wood",
        "marble",
        "granite",
        "tiles",
        "concrete",
        "glass",
        "metal",
        "fabric",
        "leather",
        "paint",
        "wallpaper",
      ],
      required: true,
    },
    color: { type: String, default: "#F8F7F5" },
    roughness: { type: Number, min: 0, max: 1, default: 0.65 },
    metalness: { type: Number, min: 0, max: 1, default: 0.05 },
    textureUrl: { type: String, default: "" },
    textureScale: { type: Number, default: 1 },
    textureRotation: { type: Number, default: 0 },
    usage: { type: String, default: "" },
    isCustom: { type: Boolean, default: false },
  },
  { timestamps: true }
);

materialSchema.index({ projectId: 1, ownerId: 1 });

export const Material = mongoose.model("Material", materialSchema);
