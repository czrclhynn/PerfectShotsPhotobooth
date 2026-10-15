import pg from "pg";
import { config } from "../config.mjs";
const { Pool, types } = pg;
types.setTypeParser(1700, (value) => Number(value));
types.setTypeParser(20, (value) => Number(value));
export const pool = new Pool(config.db);
const camelCaseColumns = [
  "passwordHash",
  "createdAt",
  "updatedAt",
  "expiresAt",
  "adminId",
  "csrfToken",
  "eventTypeId",
  "durationHours",
  "outputType",
  "packageKind",
  "fullDay",
  "displayOrder",
  "clientId",
  "eventDate",
  "startTime",
  "endTime",
  "serviceAreaId",
  "packageName",
  "packagePrice",
  "serviceAreaName",
  "travelFee",
  "layoutId",
  "layoutName",
  "paymentStatus",
  "amountPaid",
  "totalAmount",
  "adminNotes",
  "termsContent",
  "idempotencyKey",
  "requestHash",
  "tokenHash",
  "bookingId",
  "addonId",
];
function normalizeSql(sql) {
  let index = 0;
  let normalized = sql.replace(/`([^`]+)`/g, '"$1"').replace(/\?/g, () => `$${++index}`);
  for (const column of camelCaseColumns) {
    const pattern = new RegExp(`(?<![A-Za-z0-9_\"])\\b${column}\\b(?![A-Za-z0-9_\"])`, "g");
    normalized = normalized.replace(pattern, `"${column}"`);
  }
  return normalized;
}
export async function query(sql, values = [], connection = pool) {
  const { rows } = await connection.query(normalizeSql(sql), values);
  if (Array.isArray(rows))
    for (const row of rows)
      for (const key of ["startTime", "endTime"])
        if (typeof row[key] === "string") row[key] = row[key].slice(0, 5);
  return rows;
}
export async function transaction(work, lock) {
  const connection = await pool.connect();
  try {
    if (lock) {
      const rows = await query(
        "SELECT pg_try_advisory_xact_lock(hashtext(?)) AS acquired",
        [lock],
        connection,
      );
      if (!rows[0].acquired)
        throw Object.assign(new Error("Another update is in progress. Please retry."), {
          status: 409,
        });
    }
    await connection.query("BEGIN");
    const result = await work(connection);
    await connection.query("COMMIT");
    return result;
  } catch (error) {
    await connection.query("ROLLBACK");
    throw error;
  } finally {
    connection.release();
  }
}
export async function insert(table, values, connection = pool) {
  const keys = Object.keys(values);
  return query(
    `INSERT INTO "${table}" (${keys.map((k) => `"${k}"`).join(",")}) VALUES (${keys.map(() => "?").join(",")})`,
    keys.map((k) =>
      typeof values[k] === "object" && values[k] !== null ? JSON.stringify(values[k]) : values[k],
    ),
    connection,
  );
}
export async function update(table, id, values, connection = pool) {
  const keys = Object.keys(values);
  return query(
    `UPDATE "${table}" SET ${keys.map((k) => `"${k}" = ?`).join(",")} WHERE id = ?`,
    [
      ...keys.map((k) =>
        typeof values[k] === "object" && values[k] !== null ? JSON.stringify(values[k]) : values[k],
      ),
      id,
    ],
    connection,
  );
}
