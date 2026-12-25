import mongoose from "mongoose";

const furnitureSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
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
        "decor",
        "storage",
      ],
      required: true,
    },
    width: { type: Number, required: true },
    depth: { type: Number, required: true },
    height: { type: Number, required: true },
    defaultColor: { type: String, default: "#B8A18E" },
    modelUrl: { type: String, default: "" },
    thumbnailUrl: { type: String, default: "" },
    isCustom: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Furniture = mongoose.model("Furniture", furnitureSchema);
