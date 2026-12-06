import dotenv from "dotenv";

dotenv.config();

const normalizeOrigin = (url: string) => url.trim().replace(/\/+$/, "");

const configuredOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const productionOrigins = ["https://lamset-anaqa.vercel.app"];
const devOrigins = ["http://localhost:3000", "http://127.0.0.1:3000"];

const nodeEnv = process.env.NODE_ENV || "development";

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/lamset_anaqa",
  jwtSecret: process.env.JWT_SECRET || "lamset_anaqa_fallback_dev_secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  frontendUrl: normalizeOrigin(process.env.FRONTEND_URL || "http://localhost:3000"),
  allowedOrigins: Array.from(
    new Set([
      ...configuredOrigins,
      ...productionOrigins,
      ...(nodeEnv !== "production" ? devOrigins : []),
    ])
  ),
  adminEmail: process.env.ADMIN_EMAIL || "admin@lamsetanaqa.com",
  adminPassword: process.env.ADMIN_PASSWORD || "Admin@123456",
  adminName: process.env.ADMIN_NAME || "Lamset Anaqa Admin",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
  },
  ai: {
    provider: process.env.AI_PROVIDER || "openai",
    apiKey: process.env.AI_API_KEY || "",
    model: process.env.AI_MODEL || "gpt-4o-mini",
    baseUrl: process.env.AI_BASE_URL || "https://api.openai.com/v1",
  },
};
