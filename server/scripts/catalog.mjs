import { readFile } from "node:fs/promises";
import { pool, query, insert, transaction } from "../db/index.mjs";
import { packages, eventTypes, addons, areas, terms, settings } from "../db/catalog.mjs";
const samples = JSON.parse(await readFile(new URL("../db/samples.json", import.meta.url), "utf8"));
try {
  await transaction(async (connection) => {
    for (const [table, rows] of [
      ["event_types", eventTypes],
      ["packages", packages],
      ["addons", addons],
      ["service_areas", areas],
      ["sample_outputs", samples],
      ["terms", [{ id: 1, content: terms }]],
      ["settings", [{ id: 1, value: settings }]],
    ]) {
      for (const row of rows) {
        const exists = await query(`SELECT id FROM \`${table}\` WHERE id=?`, [row.id], connection);
        if (!exists.length) await insert(table, row, connection);
      }
    }
  }, "perfectshots:catalog");
  console.log(
    `Catalog initialized: ${packages.length} packages and ${samples.length} real samples. Existing records were preserved.`,
  );
} finally {
  await pool.end();
}
