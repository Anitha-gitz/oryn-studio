import dotenv from "dotenv";

dotenv.config();

const nodeEnv = process.env.NODE_ENV || "development";
const jwtSecret = process.env.JWT_SECRET;

if (nodeEnv === "production" && !jwtSecret) {
  throw new Error("JWT_SECRET environment variable is required in production.");
}

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv,
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/oryn-studio",
  jwtSecret: jwtSecret || "oryn-studio-local-dev-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  uploadDir: process.env.UPLOAD_DIR || "uploads",
};
