import { Router } from "express";
import { getMe, login, register } from "../controllers/authController.js";
import { requireAuth, requireDatabase } from "../middleware/auth.js";

const router = Router();

router.post("/register", requireDatabase, register);
router.post("/login", requireDatabase, login);
router.get("/me", requireDatabase, requireAuth, getMe);

export default router;
