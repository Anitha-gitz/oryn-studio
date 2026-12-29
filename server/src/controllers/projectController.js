import crypto from "node:crypto";
import { DesignProject } from "../models/DesignProject.js";
import { ProjectSettings } from "../models/ProjectSettings.js";
import { Room } from "../models/Room.js";
import { Furniture } from "../models/Furniture.js";
import { Material } from "../models/Material.js";

const VALID_FURN_CATEGORIES = new Set([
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
]);

const VALID_MAT_CATEGORIES = new Set([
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
]);

const inferMatCategory = (materialId = "") => {
  const prefix = String(materialId).split("-")[0].toLowerCase();
  return VALID_MAT_CATEGORIES.has(prefix) ? prefix : "paint";
};

/**
 * Synchronizes every related MongoDB collection (rooms, furnitures, materials,
 * projectsettings) whenever a project is created, updated, or duplicated.
 */
const syncProjectCollections = async (project, ownerId) => {
  const projectId = project._id;
  const rooms = Array.isArray(project.rooms) ? project.rooms : [];

  // 1. ProjectSettings
  await ProjectSettings.findOneAndUpdate(
    { projectId },
    { projectId, settings: project.settings || {} },
    { upsert: true, new: true }
  );

  // 2. Rooms collection
  await Room.deleteMany({ projectId });
  if (rooms.length > 0) {
    await Room.insertMany(
      rooms.map((r) => ({
        projectId,
        ownerId,
        room: r,
      }))
    );
  }

  // 3. Furniture collection (all placed elements per project & user)
  await Furniture.deleteMany({ projectId });
  const furnDocs = [];
  const matMap = new Map();

  for (const r of rooms) {
    if (r.wallMaterialId) {
      matMap.set(`wall:${r.wallMaterialId}:${r.wallColor}`, {
        ownerId,
        projectId,
        slug: `${projectId}-wall-${r.wallMaterialId}-${String(r.wallColor || "").replace("#", "")}-${r.id}`,
        name: r.wallMaterialId,
        category: inferMatCategory(r.wallMaterialId),
        color: r.wallColor || "#E9E3DB",
        usage: `room-wall:${r.name}`,
        isCustom: false,
      });
    }
    if (r.floorMaterialId) {
      matMap.set(`floor:${r.floorMaterialId}:${r.floorColor}`, {
        ownerId,
        projectId,
        slug: `${projectId}-floor-${r.floorMaterialId}-${String(r.floorColor || "").replace("#", "")}-${r.id}`,
        name: r.floorMaterialId,
        category: inferMatCategory(r.floorMaterialId),
        color: r.floorColor || "#C4A47E",
        usage: `room-floor:${r.name}`,
        isCustom: false,
      });
    }

    for (const f of r.furniture || []) {
      const cat = VALID_FURN_CATEGORIES.has(f.category) ? f.category : "living";
      furnDocs.push({
        ownerId,
        projectId,
        roomId: r.id,
        itemId: f.id,
        assetKey: f.assetKey || "custom",
        name: f.name,
        category: cat,
        width: Number(f.width) || 2,
        depth: Number(f.depth ?? f.height) || 2,
        height: Number(f.elevationHeight ?? 2.6) || 2.6,
        x: Number(f.x) || 0,
        y: Number(f.y) || 0,
        z: Number(f.z) || 0,
        rotation: Number(f.rotation) || 0,
        defaultColor: f.color || "#B8A18E",
        materialId: f.materialId || "",
        shape: f.shape || "",
        modelUrl: f.modelUrl || "",
        isCustom: Boolean(f.modelUrl),
      });

      if (f.materialId) {
        matMap.set(`furn:${f.materialId}:${f.color}`, {
          ownerId,
          projectId,
          slug: `${projectId}-furn-${f.materialId}-${String(f.color || "").replace("#", "")}-${f.id}`,
          name: f.materialId,
          category: inferMatCategory(f.materialId),
          color: f.color || "#B8A18E",
          roughness: typeof f.roughness === "number" ? f.roughness : 0.65,
          metalness: typeof f.metalness === "number" ? f.metalness : 0.05,
          usage: `furniture:${f.name}`,
          isCustom: false,
        });
      }
    }
  }

  if (furnDocs.length > 0) {
    await Furniture.insertMany(furnDocs);
  }

  // 4. Materials collection (project-scoped used materials)
  await Material.deleteMany({ projectId });
  if (matMap.size > 0) {
    await Material.insertMany(Array.from(matMap.values()));
  }
};

const cleanupProjectCollections = async (projectId) => {
  await Promise.all([
    ProjectSettings.deleteOne({ projectId }),
    Room.deleteMany({ projectId }),
    Furniture.deleteMany({ projectId }),
    Material.deleteMany({ projectId }),
  ]);
};

const normalizeRooms = (rooms = []) =>
  Array.isArray(rooms)
    ? rooms.map((r) => ({
        ...r,
        length: r.length ?? r.height ?? 12,
        height: r.height ?? r.length ?? 12,
        furniture: Array.isArray(r.furniture)
          ? r.furniture.map((f) => ({
              ...f,
              depth: f.depth ?? f.height ?? 2,
              height: f.height ?? f.depth ?? 2,
              elevationHeight: f.elevationHeight ?? 2.6,
            }))
          : [],
      }))
    : [];

export const listProjects = async (req, res, next) => {
  try {
    const projects = await DesignProject.find({ ownerId: req.user._id })
      .sort({ updatedAt: -1 })
      .select("-__v");

    return res.json({ projects });
  } catch (error) {
    return next(error);
  }
};

export const getProject = async (req, res, next) => {
  try {
    const project = await DesignProject.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
    }).select("-__v");

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    return res.json({ project });
  } catch (error) {
    return next(error);
  }
};

export const getSharedProject = async (req, res, next) => {
  try {
    const project = await DesignProject.findOne({
      shareToken: req.params.token,
      isShared: true,
    }).select("-ownerId -__v");

    if (!project) {
      return res.status(404).json({ error: "Shared project not found" });
    }

    return res.json({ project });
  } catch (error) {
    return next(error);
  }
};

export const createProject = async (req, res, next) => {
  try {
    const {
      name = "Untitled Project",
      description = "",
      floors = [{ id: "floor-ground", name: "Ground Floor", level: 0, elevationY: 0 }],
      rooms = [],
      balconies = [],
      customWalls = [],
      customFloors = [],
      annotations = [],
      mergedWallPairs = [],
      separateWallPairs = [],
      settings = {},
      thumbnailUrl = "",
    } = req.body || {};

    const project = await DesignProject.create({
      ownerId: req.user._id,
      name: String(name).trim() || "Untitled Project",
      description,
      floors,
      rooms: normalizeRooms(rooms),
      balconies,
      customWalls,
      customFloors,
      annotations,
      mergedWallPairs,
      separateWallPairs,
      settings,
      thumbnailUrl,
      lastSavedAt: new Date(),
    });

    await syncProjectCollections(project, req.user._id);

    return res.status(201).json({ project });
  } catch (error) {
    return next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const allowedUpdates = [
      "name",
      "description",
      "floors",
      "rooms",
      "balconies",
      "customWalls",
      "customFloors",
      "annotations",
      "mergedWallPairs",
      "separateWallPairs",
      "settings",
      "thumbnailUrl",
    ];
    const updates = { lastSavedAt: new Date() };

    for (const key of allowedUpdates) {
      if (req.body && key in req.body) {
        updates[key] =
          key === "rooms" ? normalizeRooms(req.body[key]) : req.body[key];
      }
    }

    const project = await DesignProject.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-__v");

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    await syncProjectCollections(project, req.user._id);

    return res.json({ project });
  } catch (error) {
    return next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await DesignProject.findOneAndDelete({
      _id: req.params.id,
      ownerId: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    await cleanupProjectCollections(project._id);
    return res.json({ deleted: true, id: req.params.id });
  } catch (error) {
    return next(error);
  }
};

export const duplicateProject = async (req, res, next) => {
  try {
    const source = await DesignProject.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
    });

    if (!source) {
      return res.status(404).json({ error: "Project not found" });
    }

    const copy = await DesignProject.create({
      ownerId: req.user._id,
      name: `${source.name} (Copy)`,
      description: source.description,
      floors: source.floors,
      rooms: source.rooms,
      balconies: source.balconies,
      customWalls: source.customWalls,
      customFloors: source.customFloors || [],
      annotations: source.annotations,
      mergedWallPairs: source.mergedWallPairs,
      separateWallPairs: source.separateWallPairs,
      settings: source.settings,
      thumbnailUrl: source.thumbnailUrl,
      lastSavedAt: new Date(),
    });

    await syncProjectCollections(copy, req.user._id);

    return res.status(201).json({ project: copy });
  } catch (error) {
    return next(error);
  }
};

export const shareProject = async (req, res, next) => {
  try {
    const project = await DesignProject.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    const enableShare =
      typeof req.body?.isShared === "boolean" ? req.body.isShared : true;

    project.isShared = enableShare;
    if (enableShare && !project.shareToken) {
      project.shareToken = crypto.randomBytes(12).toString("hex");
    }

    await project.save();

    return res.json({
      isShared: project.isShared,
      shareToken: project.shareToken,
      sharePath: project.isShared
        ? `/design-studio?share=${project.shareToken}`
        : null,
    });
  } catch (error) {
    return next(error);
  }
};
