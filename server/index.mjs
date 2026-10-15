import { app } from "./app.mjs";
import { config } from "./config.mjs";
import { pool } from "./db/index.mjs";
const server = app.listen(config.port, process.env.API_HOST || "127.0.0.1", () =>
  console.log(`Perfect Shots API listening on port ${config.port}`),
);
async function stop() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
