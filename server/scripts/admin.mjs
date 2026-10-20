import { randomUUID } from "node:crypto";
import { pool, query, insert, update, transaction } from "../db/index.mjs";
import { hashPassword } from "../services/auth.mjs";
import { parse, schemas } from "../services/validation.mjs";
const input = parse(schemas.accounts, {
  name: process.env.ADMIN_NAME || "Perfect Shots Admin",
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
  role: "Super Admin",
  status: "active",
});
if (!input.password) throw new Error("Provide ADMIN_PASSWORD through your environment.");
try {
  await transaction(async (c) => {
    const old = (await query("SELECT id FROM admin_users WHERE email=?", [input.email], c))[0];
    if (old && !process.argv.includes("--reset-password"))
      throw new Error("Account exists. Use --reset-password explicitly to replace its password.");
    const passwordHash = await hashPassword(input.password);
    delete input.password;
    if (old) {
      await update("admin_users", old.id, { passwordHash }, c);
      await query("DELETE FROM sessions WHERE adminId=?", [old.id], c);
    } else await insert("admin_users", { id: randomUUID(), ...input, passwordHash }, c);
  }, "perfectshots:accounts");
  console.log("Administrator account saved. No password is printed.");
} finally {
  await pool.end();
}
