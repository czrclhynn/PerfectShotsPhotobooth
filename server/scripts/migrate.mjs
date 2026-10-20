import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { root } from "../config.mjs";
import { pool, query } from "../db/index.mjs";
const connection = await pool.connect();
try {
  await connection.query("BEGIN");
  await query("SELECT pg_advisory_xact_lock(hashtext('perfectshots:migrations'))", [], connection);
  await query(
    "CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(190) PRIMARY KEY, checksum CHAR(64) NOT NULL, applied_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP)",
    [],
    connection,
  );
  const directory = path.join(root, "server/db/migrations");
  for (const name of (await readdir(directory)).filter((n) => n.endsWith(".sql")).sort()) {
    const sql = await readFile(path.join(directory, name), "utf8");
    const checksum = createHash("sha256").update(sql).digest("hex");
    const previous = await query(
      "SELECT checksum FROM schema_migrations WHERE name=?",
      [name],
      connection,
    );
    if (previous.length) {
      if (previous[0].checksum !== checksum)
        throw new Error(
          `Applied migration ${name} has changed. Restore it and create a new migration.`,
        );
      continue;
    }
    for (const statement of sql
      .split("-- statement")
      .map((s) => s.trim())
      .filter(Boolean))
      await connection.query(statement);
    await query(
      "INSERT INTO schema_migrations(name,checksum) VALUES(?,?)",
      [name, checksum],
      connection,
    );
    console.log(`Applied ${name}`);
  }
  console.log("Schema is up to date.");
  await connection.query("COMMIT");
} catch (error) {
  await connection.query("ROLLBACK");
  throw error;
} finally {
  connection.release();
  await pool.end();
}
