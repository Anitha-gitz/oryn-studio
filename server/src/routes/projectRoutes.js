import { Router } from "express";
import {
  createProject,
  deleteProject,
  duplicateProject,
  getProject,
  getSharedProject,
  listProjects,
  shareProject,
  updateProject,
} from "../controllers/projectController.js";
import { requireAuth, requireDatabase } from "../middleware/auth.js";

const router = Router();

// Public shared project view
router.get("/shared/:token", requireDatabase, getSharedProject);

// Protected project routes
router.use(requireDatabase, requireAuth);
router.get("/", listProjects);
router.post("/", createProject);
router.get("/:id", getProject);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);
router.post("/:id/duplicate", duplicateProject);
router.post("/:id/share", shareProject);

export default router;
