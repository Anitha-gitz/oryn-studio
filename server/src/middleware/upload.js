import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { env } from "../config/env.js";

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

export const uploadRoot = path.resolve(process.cwd(), env.uploadDir);
ensureDir(path.join(uploadRoot, "models"));
ensureDir(path.join(uploadRoot, "textures"));
ensureDir(path.join(uploadRoot, "renders"));

const allowedFolders = new Set(["models", "textures", "renders"]);

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const folder = allowedFolders.has(req.params.folder)
      ? req.params.folder
      : "textures";
    const targetDir = path.join(uploadRoot, folder);
    ensureDir(targetDir);
    cb(null, targetDir);
  },
  filename: (_req, file, cb) => {
    const safeExt = path.extname(file.originalname).toLowerCase().slice(0, 12);
    const base = path
      .basename(file.originalname, safeExt)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 40);
    cb(null, `${Date.now()}-${base}${safeExt}`);
  },
});

const allowedExtensions = new Set([
  ".glb",
  ".gltf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".json",
]);

export const uploadAsset = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.has(ext)) {
      return cb(new Error(`Unsupported file type: ${ext}`));
    }
    return cb(null, true);
  },
});
