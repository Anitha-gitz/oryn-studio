import { buildPublicAssetUrl } from "../services/storageService.js";
import { Furniture } from "../models/Furniture.js";
import { Material } from "../models/Material.js";
import { getDatabaseStatus } from "../config/db.js";

export const handleAssetUpload = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const folder = ["models", "textures", "renders"].includes(req.params.folder)
    ? req.params.folder
    : "textures";

  const url = buildPublicAssetUrl(req, folder, req.file.filename);

  return res.status(201).json({
    filename: req.file.filename,
    originalName: req.file.originalname,
    size: req.file.size,
    folder,
    url,
  });
};

export const listCustomFurniture = async (_req, res, next) => {
  try {
    if (!getDatabaseStatus().connected) {
      return res.json({ items: [] });
    }
    const items = await Furniture.find({ isCustom: true }).sort({
      createdAt: -1,
    });
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
};

export const listCustomMaterials = async (_req, res, next) => {
  try {
    if (!getDatabaseStatus().connected) {
      return res.json({ items: [] });
    }
    const items = await Material.find({ isCustom: true }).sort({
      createdAt: -1,
    });
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
};
