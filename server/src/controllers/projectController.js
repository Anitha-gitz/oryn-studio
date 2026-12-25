import crypto from "node:crypto";
import { DesignProject } from "../models/DesignProject.js";
import { ProjectSettings } from "../models/ProjectSettings.js";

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
      rooms = [],
      customWalls = [],
      annotations = [],
      settings = {},
      thumbnailUrl = "",
    } = req.body || {};

    const project = await DesignProject.create({
      ownerId: req.user._id,
      name: String(name).trim() || "Untitled Project",
      description,
      rooms: normalizeRooms(rooms),
      customWalls,
      annotations,
      settings,
      thumbnailUrl,
      lastSavedAt: new Date(),
    });

    await ProjectSettings.findOneAndUpdate(
      { projectId: project._id },
      { projectId: project._id, settings: project.settings },
      { upsert: true, new: true }
    );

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
      "rooms",
      "customWalls",
      "annotations",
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

    if (updates.settings) {
      await ProjectSettings.findOneAndUpdate(
        { projectId: project._id },
        { projectId: project._id, settings: project.settings },
        { upsert: true }
      );
    }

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

    await ProjectSettings.deleteOne({ projectId: project._id });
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
      rooms: source.rooms,
      customWalls: source.customWalls,
      annotations: source.annotations,
      settings: source.settings,
      thumbnailUrl: source.thumbnailUrl,
      lastSavedAt: new Date(),
    });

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
