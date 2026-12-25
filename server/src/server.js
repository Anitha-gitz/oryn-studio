import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { connectDatabase, getDatabaseStatus } from "./config/db.js";
import { uploadRoot } from "./middleware/upload.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import assetRoutes from "./routes/assetRoutes.js";

const app = express();

app.use(
  cors({
    origin: env.clientOrigin.split(",").map((origin) => origin.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Local asset serving (models, textures, renders)
app.use("/uploads", express.static(uploadRoot));

// Health check
app.get("/api/health", (_req, res) => {
  const db = getDatabaseStatus();
  res.json({
    status: "ok",
    service: "ORYN Studio API",
    timestamp: new Date().toISOString(),
    dbConnected: db.connected,
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/assets", assetRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  await connectDatabase();
  app.listen(env.port, "0.0.0.0", () => {
    console.log(`[ORYN API] Server running on http://0.0.0.0:${env.port}`);
  });
};

startServer();
