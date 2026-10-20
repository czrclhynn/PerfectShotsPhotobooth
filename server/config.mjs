import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const production = process.env.NODE_ENV === "production";
export const config = {
  port: Number(process.env.API_PORT || 3001),
  origin: process.env.APP_ORIGIN || "http://localhost:8443",
  uploads: path.resolve(root, process.env.UPLOAD_DIR || "var/uploads"),
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "perfectshots",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "perfectshots",
    max: 10,
    ...(process.env.DB_SSL === "true"
      ? { ssl: { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === "true" } }
      : {}),
  },
};
if (production && (!process.env.APP_ORIGIN?.startsWith("https://") || !process.env.DB_PASSWORD)) {
  throw new Error("Production requires HTTPS APP_ORIGIN and DB_PASSWORD.");
}
