import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { getDatabaseStatus } from "../config/db.js";

export const requireDatabase = (req, res, next) => {
  if (!getDatabaseStatus().connected) {
    return res.status(503).json({
      error: "Database unavailable",
      message:
        "MongoDB is not connected. Start MongoDB or configure MONGODB_URI in server/.env.",
    });
  }
  return next();
};

export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub);

    if (!user) {
      return res.status(401).json({ error: "User no longer exists" });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};
