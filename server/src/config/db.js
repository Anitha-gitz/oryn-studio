import mongoose from "mongoose";
import { env } from "./env.js";

let isConnected = false;

export const connectDatabase = async () => {
  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(env.mongodbUri, {
      dbName: process.env.MONGODB_DB_NAME || "oryn-studio",
      serverSelectionTimeoutMS: 10000,
    });
    isConnected = true;
    console.log(
      `[ORYN DB] Connected to MongoDB database: ${mongoose.connection.name}`
    );
  } catch (error) {
    isConnected = false;
    console.warn(
      `[ORYN DB] MongoDB connection unavailable (${error.message}). Server is running in API standby mode; start MongoDB or set MONGODB_URI to enable persistent cloud/DB saves.`
    );
  }
};

export const getDatabaseStatus = () => ({
  connected: isConnected && mongoose.connection.readyState === 1,
  readyState: mongoose.connection.readyState,
});

mongoose.connection.on("disconnected", () => {
  isConnected = false;
});

mongoose.connection.on("connected", () => {
  isConnected = true;
});
