
import express from "express";
import multer from "multer";

import { editRoomDesign } from "../controllers/designController.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      callback(null, true);
    } else {
      callback(new Error("Only JPG, PNG and WebP images are allowed."));
    }
  },
});

router.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Design API is ready.",
  });
});

router.post("/edit", upload.single("image"), editRoomDesign);

export default router;
