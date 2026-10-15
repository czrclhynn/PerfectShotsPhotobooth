import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { config, production, root } from "./config.mjs";
import { query } from "./db/index.mjs";
import { publicRoutes } from "./routes/public.mjs";
import { authRoutes, adminRoutes } from "./routes/admin.mjs";
export const app = express();
app.disable("x-powered-by");
if (process.env.TRUST_PROXY_HOPS) app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS));
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "blob:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'self'"],
        upgradeInsecureRequests: production ? [] : null,
      },
    },
    strictTransportSecurity: production ? undefined : false,
  }),
);
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use(
  "/api",
  rateLimit({
    windowMs: 60000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many requests. Please wait a moment." },
  }),
);
app.use("/api", (req, res, next) => {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.get("origin") !== config.origin)
    return res.status(403).json({
      message: "This request must come from the Perfect Shots website.",
    });
  next();
});
app.use(express.json({ limit: "128kb" }));
app.get("/api/health", async (req, res) => {
  await query("SELECT 1");
  res.json({ status: "ok" });
});
app.use("/api/auth", authRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", (req, res) => res.status(404).json({ message: "API resource not found." }));
app.use(
  "/media/packages",
  express.static(path.join(root, "packages"), {
    dotfiles: "deny",
    index: false,
    maxAge: "1d",
  }),
);
app.use(
  "/media/samples",
  express.static(path.join(root, "assets/images"), {
    dotfiles: "deny",
    index: false,
    maxAge: "1d",
  }),
);
app.use(
  "/uploads",
  express.static(config.uploads, {
    dotfiles: "deny",
    index: false,
    maxAge: "1d",
  }),
);
app.use(["/media", "/uploads"], (req, res) => res.status(404).end());
if (production) {
  app.use(express.static(path.join(root, "dist")));
  app.get("/{*path}", (req, res) => res.sendFile(path.join(root, "dist/index.html")));
}
app.use((err, req, res, next) => {
  const requestId = randomUUID();
  let status = err.status || 500;
  let message = err.status
    ? err.message
    : "The service is temporarily unavailable. Please try again.";
  if (
    [
      "ECONNREFUSED",
      "ER_ACCESS_DENIED_ERROR",
      "ER_BAD_DB_ERROR",
      "ER_NO_SUCH_TABLE",
      "28P01",
      "3D000",
      "42P01",
    ].includes(
      err.code,
    )
  ) {
    status = 503;
    message = "We cannot connect to our booking service right now. Please try again later.";
  }
  if (["ER_DUP_ENTRY", "23505"].includes(err.code)) {
    status = 409;
    message = "This record already exists. Please review your details.";
  }
  if (["ER_NO_REFERENCED_ROW_2", "23503"].includes(err.code)) {
    status = 422;
    message = "A selected record no longer exists. Refresh and select it again.";
  }
  if (err.code === "LIMIT_FILE_SIZE") {
    status = 422;
    message = "Choose an image smaller than 4 MB.";
  }
  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "The request could not be read.";
  }
  if (status >= 500)
    console.error(JSON.stringify({ requestId, code: err.code || "INTERNAL_ERROR" }));
  res.status(status).json({ message, fields: err.fields, requestId });
});
