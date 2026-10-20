import { randomBytes, createHash, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { query } from "../db/index.mjs";
import { production } from "../config.mjs";
import { fail } from "./validation.mjs";
const scrypt = promisify(scryptCallback);
export const digest = (value) => createHash("sha256").update(value).digest("hex");
export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await scrypt(password, salt, 64, {
    N: 131072,
    r: 8,
    p: 1,
    maxmem: 256 * 1024 * 1024,
  });
  return `scrypt:${salt}:${hash.toString("hex")}`;
}
export async function verifyPassword(password, encoded) {
  const [, salt, expected] = encoded.split(":");
  const hash = await scrypt(password, salt, 64, {
    N: 131072,
    r: 8,
    p: 1,
    maxmem: 256 * 1024 * 1024,
  });
  const target = Buffer.from(expected, "hex");
  return target.length === hash.length && timingSafeEqual(hash, target);
}
const cookieName = production ? "__Host-ps_session" : "ps_session";
const cookieOptions = {
  httpOnly: true,
  secure: production,
  sameSite: "strict",
  path: "/",
};
export function tokenFrom(req) {
  return (
    (req.headers.cookie || "")
      .split(";")
      .map((s) => s.trim())
      .find((s) => s.startsWith(cookieName + "="))
      ?.slice(cookieName.length + 1) || ""
  );
}
export async function createSession(res, user) {
  const token = randomBytes(32).toString("hex");
  const csrfToken = randomBytes(32).toString("hex");
  await query('DELETE FROM sessions WHERE "expiresAt" <= CURRENT_TIMESTAMP');
  await query(
    "INSERT INTO sessions(tokenHash,adminId,csrfToken,expiresAt) VALUES(?,?,?,CURRENT_TIMESTAMP + INTERVAL '8 hours')",
    [digest(token), user.id, csrfToken],
  );
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: 8 * 3600000 });
  return csrfToken;
}
export async function destroySession(req, res, clearCookie = true) {
  await query("DELETE FROM sessions WHERE tokenHash=?", [digest(tokenFrom(req))]);
  if (clearCookie) res.clearCookie(cookieName, cookieOptions);
}
export async function authenticate(req, res, next) {
  const rows = await query(
    'SELECT a.id,a.name,a.email,a.role,s."csrfToken" FROM sessions s JOIN admin_users a ON a.id=s."adminId" WHERE s."tokenHash"=? AND s."expiresAt">CURRENT_TIMESTAMP AND a.status=\'active\'',
    [digest(tokenFrom(req))],
  );
  if (!rows.length) fail(401, "Please sign in to continue.");
  req.user = rows[0];
  if (
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    req.get("X-CSRF-Token") !== req.user.csrfToken
  )
    fail(403, "Your session has changed. Refresh the page and try again.");
  next();
}
export function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role))
      fail(403, "Your account does not have permission for this action.");
    next();
  };
}
