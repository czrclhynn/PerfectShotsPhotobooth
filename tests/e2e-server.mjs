import "dotenv/config";
import { spawn, execFileSync } from "node:child_process";
process.env.DB_NAME = process.env.TEST_DB_NAME || "perfectshots_test";
process.env.NODE_ENV = "test";
process.env.API_PORT = "3002";
process.env.PORT = "8444";
process.env.APP_ORIGIN = "http://localhost:8444";
if (!process.env.DB_NAME.endsWith("_test"))
  throw new Error("An isolated _test database is required.");
if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD)
  throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD for browser tests.");
for (const script of ["migrate", "catalog", "seed-dev"])
  execFileSync(process.execPath, [`server/scripts/${script}.mjs`], {
    env: process.env,
    stdio: "inherit",
  });
execFileSync(process.execPath, ["server/scripts/admin.mjs", "--reset-password"], {
  env: process.env,
  stdio: "inherit",
});
const children = [
  spawn(process.execPath, ["server/index.mjs"], {
    env: process.env,
    stdio: "inherit",
  }),
  spawn(process.execPath, ["node_modules/vite/bin/vite.js"], {
    env: process.env,
    stdio: "inherit",
  }),
];
for (const child of children)
  child.on("exit", () => {
    for (const other of children) other.kill();
  });
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => {
    for (const child of children) child.kill();
  });
