
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import designRoutes from "./routes/designRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json({ limit: "10mb" }));

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Oryn Studio AI backend is running.",
  });
});

app.use("/api/design", designRoutes);

// Handle upload and other API errors
app.use((error, req, res, next) => {
  console.error("API error:", error.message);

  res.status(error instanceof multer.MulterError ? 400 : 400).json({
    success: false,
    message: error.message || "Something went wrong.",
  });
});

app.listen(PORT, () => {
  console.log(`Oryn AI server running at http://localhost:${PORT}`);
});
