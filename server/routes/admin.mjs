import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import multer from "multer";
import sharp from "sharp";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { query, insert, update, transaction } from "../db/index.mjs";
import { config, root } from "../config.mjs";
import {
  authenticate,
  authorize,
  createSession,
  destroySession,
  verifyPassword,
  hashPassword,
  digest,
} from "../services/auth.mjs";
import {
  parse,
  fail,
  schemas,
  settingsSchema,
  bookingSchema,
  bookingUpdateSchema,
  date,
  bookingStatuses,
} from "../services/validation.mjs";
import { saveBooking, bookingSelect, bookingDetail, scheduleLock } from "../services/bookings.mjs";
export const authRoutes = Router();
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many sign-in attempts. Please try again in 15 minutes.",
  },
});
// Equal-cost comparison for unknown accounts avoids a fast email-enumeration path.
const dummyHash = await hashPassword(randomUUID());
authRoutes.post("/login", loginLimit, async (req, res) => {
  const data = parse(
    z
      .object({
        email: z.email().max(190),
        password: z.string().min(1).max(128),
      })
      .strict(),
    req.body,
  );
  const user = (
    await query("SELECT * FROM admin_users WHERE email=? AND status='active'", [
      data.email.toLowerCase(),
    ])
  )[0];
  const valid = await verifyPassword(data.password, user?.passwordHash || dummyHash);
  if (!user || !valid) fail(401, "Email or password is incorrect.");
  await destroySession(req, res, false);
  const csrfToken = await createSession(res, user);
  res.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    csrfToken,
  });
});
authRoutes.get("/session", authenticate, (req, res) => {
  const { csrfToken, ...user } = req.user;
  res.json({ user, csrfToken });
});
authRoutes.post("/logout", authenticate, async (req, res) => {
  await destroySession(req, res);
  res.status(204).end();
});
export const adminRoutes = Router();
adminRoutes.use(authenticate);
adminRoutes.get("/bookings", async (req, res) => {
  const data = parse(
    z.object({
      q: z.string().max(120).default(""),
      status: z.enum(["", ...bookingStatuses]).default(""),
      packageId: z.string().max(64).default(""),
      page: z.coerce.number().int().min(1).max(100000).default(1),
    }),
    req.query,
  );
  const where = [];
  const values = [];
  if (data.q) {
    where.push("(b.reference LIKE ? OR c.name LIKE ? OR e.name LIKE ? OR b.packageName LIKE ?)");
    for (let i = 0; i < 4; i++) values.push("%" + data.q + "%");
  }
  if (data.status) {
    where.push("b.status=?");
    values.push(data.status);
  }
  if (data.packageId) {
    where.push("b.packageId=?");
    values.push(data.packageId);
  }
  const clause = where.length ? " WHERE " + where.join(" AND ") : "";
  const count = await query(
    `SELECT COUNT(*) AS total FROM bookings b JOIN clients c ON c.id=b.clientId JOIN event_types e ON e.id=b.eventTypeId ${clause}`,
    values,
  );
  const items = await query(
    `${bookingSelect}${clause} ORDER BY b.createdAt DESC,b.id DESC LIMIT 10 OFFSET ${(data.page - 1) * 10}`,
    values,
  );
  res.json({
    items: items.map(({ requestHash, idempotencyKey, termsContent, ...b }) => b),
    total: count[0].total,
    page: data.page,
  });
});
adminRoutes.get("/bookings/:id", async (req, res) => res.json(await bookingDetail(req.params.id)));
adminRoutes.post("/bookings", async (req, res) => {
  const data = parse(bookingSchema, req.body);
  res.status(201).json(await saveBooking(data, req.user));
});
adminRoutes.put("/bookings/:id", async (req, res) =>
  res.json(await saveBooking(parse(bookingUpdateSchema, req.body), req.user, req.params.id)),
);
adminRoutes.get("/calendar", async (req, res) => {
  const month = parse(z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/), req.query.month);
  const bookings = await query(
    `${bookingSelect} WHERE b.eventDate>=? AND b.eventDate<(DATE_TRUNC('month', ?::date) + INTERVAL '1 month') ORDER BY b.eventDate,b.startTime`,
    [month + "-01", month + "-01"],
  );
  const blocks = await query(
    "SELECT * FROM blocked_schedules WHERE date>=? AND date<(DATE_TRUNC('month', ?::date) + INTERVAL '1 month') ORDER BY date,startTime",
    [month + "-01", month + "-01"],
  );
  res.json({
    bookings: bookings.map(({ requestHash, idempotencyKey, termsContent, ...b }) => b),
    blocks,
  });
});
adminRoutes.get("/reports", async (req, res) => {
  const range = parse(
    z.object({ from: date, to: date }).refine((x) => x.from <= x.to, {
      message: "Start date must be before end date.",
    }),
    req.query,
  );
  const vals = [range.from, range.to];
  const filter = "eventDate BETWEEN ? AND ?";
  const summary = (
    await query(
      `SELECT COUNT(*) AS total,COUNT(*) FILTER (WHERE status='confirmed') AS confirmed,COUNT(*) FILTER (WHERE status IN ('pending','under_review','requires_changes')) AS pending,COUNT(*) FILTER (WHERE status='cancelled') AS cancelled,COUNT(*) FILTER (WHERE status='completed') AS completed,COALESCE(SUM(CASE WHEN status IN ('confirmed','completed') THEN totalAmount ELSE 0 END),0) AS bookedRevenue,COALESCE(SUM(amountPaid),0) AS collectedRevenue FROM bookings WHERE ${filter}`,
      vals,
    )
  )[0];
  const monthly = await query(
    `SELECT TO_CHAR(eventDate,'YYYY-MM') AS label,COUNT(*) AS count FROM bookings WHERE ${filter} GROUP BY label ORDER BY label`,
    vals,
  );
  const packages = await query(
    `SELECT packageName AS label,COUNT(*) AS count FROM bookings WHERE ${filter} GROUP BY packageName ORDER BY count DESC`,
    vals,
  );
  const events = await query(
    `SELECT e.name AS label,COUNT(*) AS count FROM bookings b JOIN event_types e ON e.id=b.eventTypeId WHERE ${filter} GROUP BY e.name ORDER BY count DESC`,
    vals,
  );
  res.json({ summary, monthly, packages, events });
});
const tables = {
  packages: "packages",
  addons: "addons",
  layouts: "layouts",
  samples: "sample_outputs",
  areas: "service_areas",
  blocked: "blocked_schedules",
  accounts: "admin_users",
  feedback: "feedback",
};
adminRoutes.get("/settings", async (req, res) =>
  res.json((await query("SELECT value FROM settings WHERE id=1"))[0].value),
);
adminRoutes.put("/settings", authorize("Super Admin", "Manager"), async (req, res) => {
  await update("settings", 1, { value: parse(settingsSchema, req.body) });
  res.json({ message: "Settings saved." });
});
adminRoutes.get("/terms", async (req, res) =>
  res.json(
    (await query("SELECT content,CAST(updatedAt AS TEXT) AS version FROM terms WHERE id=1"))[0],
  ),
);
adminRoutes.put("/terms", authorize("Super Admin", "Manager"), async (req, res) => {
  const data = parse(
    z.object({ content: z.string().trim().min(30).max(20000) }).strict(),
    req.body,
  );
  await update("terms", 1, data);
  res.json({ message: "Terms published." });
});
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) =>
    cb(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)),
});
adminRoutes.post(
  "/uploads",
  authorize("Super Admin", "Manager"),
  upload.single("image"),
  async (req, res) => {
    if (!req.file) fail(422, "Choose a JPG, PNG, or WebP image under 4 MB.");
    await mkdir(config.uploads, { recursive: true });
    const filename = randomUUID() + ".webp";
    try {
      await sharp(req.file.buffer, { limitInputPixels: 25000000 })
        .rotate()
        .resize({
          width: 2000,
          height: 2000,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 88 })
        .toFile(path.join(config.uploads, filename));
    } catch {
      fail(422, "The file is not a supported image, or its dimensions are too large.");
    }
    res.status(201).json({ image: "/uploads/" + filename });
  },
);
adminRoutes.get("/:entity", async (req, res) => {
  const { entity } = req.params;
  if (!tables[entity]) fail(404, "Section not found.");
  if (entity === "accounts" && req.user.role !== "Super Admin")
    fail(403, "Only a Super Admin can manage accounts.");
  const columns = entity === "accounts" ? "id,name,email,role,status,createdAt,updatedAt" : "*";
  res.json(
    await query(
      `SELECT ${columns} FROM \`${tables[entity]}\` ORDER BY ${
        entity === "samples"
          ? "displayOrder, name"
          : entity === "blocked"
            ? "date"
            : "createdAt DESC"
      }`,
    ),
  );
});
async function writeRecord(req, res) {
  const { entity, id } = req.params;
  const table = tables[entity];
  if (!table) fail(404, "Section not found.");
  if (!["Super Admin", "Manager"].includes(req.user.role))
    fail(403, "A Manager or Super Admin account is required.");
  if (entity === "accounts" && req.user.role !== "Super Admin")
    fail(403, "Only a Super Admin can manage accounts.");
  if (entity === "feedback" && !id) fail(405, "Feedback must be submitted by a customer.");
  const data = parse(schemas[entity], req.body);
  if (data.image) {
    const prefix = data.image.startsWith("/uploads/") ? "/uploads/" : data.image.startsWith("/media/packages/") ? "/media/packages/" : "/media/samples/";
    const directory = prefix === "/uploads/" ? config.uploads : path.join(root, prefix === "/media/packages/" ? "packages" : "assets/images");
    let file;
    try { file = path.resolve(directory, decodeURIComponent(data.image.slice(prefix.length))); }
    catch { fail(422, "Choose a valid image.", { image: "Invalid image path." }); }
    if (!file.startsWith(path.resolve(directory) + path.sep) || !/\.(png|jpe?g|webp)$/i.test(file) || !await stat(file).then(s => s.isFile()).catch(() => false))
      fail(422, "Choose an existing repository image or upload a new image.", { image: "This image is unavailable. Upload it again." });
  }
  await transaction(
    async (connection) => {
      const previous = id
        ? (await query(`SELECT id FROM \`${table}\` WHERE id=?`, [id], connection))[0]
        : null;
      if (id && !previous) fail(404, "Record not found.");
      if (entity === "accounts") {
        if (!id && !data.password)
          fail(422, "A password is required for a new account.", {
            password: "Use at least 12 characters.",
          });
        if (id === req.user.id && (data.status !== "active" || data.role !== "Super Admin"))
          fail(422, "You cannot deactivate or remove your own administrator role.");
        if (id) {
          const admins = await query(
            "SELECT id FROM admin_users WHERE role='Super Admin' AND status='active' FOR UPDATE",
            [],
            connection,
          );
          if (
            admins.length === 1 &&
            admins[0].id === id &&
            (data.status !== "active" || data.role !== "Super Admin")
          )
            fail(409, "Keep at least one active Super Admin.");
        }
        if (data.password) data.passwordHash = await hashPassword(data.password);
        delete data.password;
      }
      if (entity === "blocked") {
        if (data.fullDay) {
          data.startTime = null;
          data.endTime = null;
        }
        const collisions = await query(
          "SELECT id FROM bookings WHERE eventDate=? AND status NOT IN ('cancelled','no_show','completed') AND (?=1 OR (startTime<? AND endTime>?)) LIMIT 1",
          [data.date, data.fullDay ? 1 : 0, data.endTime, data.startTime],
          connection,
        );
        if (collisions.length)
          fail(
            409,
            "This block overlaps an existing booking. Reschedule or cancel the booking first.",
          );
      }
      if (id) await update(table, id, data, connection);
      else await insert(table, { id: randomUUID(), ...data }, connection);
      if (entity === "accounts" && id)
        await query("DELETE FROM sessions WHERE adminId=?", [id], connection);
    },
    entity === "blocked"
      ? scheduleLock
      : entity === "accounts"
        ? "perfectshots:accounts"
        : undefined,
  );
  res.status(id ? 200 : 201).json({ message: "Saved successfully." });
}
adminRoutes.post("/:entity", writeRecord);
adminRoutes.put("/:entity/:id", writeRecord);
adminRoutes.delete("/:entity/:id", authorize("Super Admin", "Manager"), async (req, res) => {
  const { entity, id } = req.params;
  if (entity !== "blocked") fail(405, "Archive this record to preserve booking history.");
  await transaction(async (c) => {
    const result = await query("DELETE FROM blocked_schedules WHERE id=?", [id], c);
    if (!result.affectedRows) fail(404, "Blocked schedule not found.");
  }, scheduleLock);
  res.status(204).end();
});
