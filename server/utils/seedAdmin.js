import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import { checkPasswordProblem } from "./passwordPolicy.js";

export const BCRYPT_COST = 11; // how much work one password check takes (higher = slower for attackers)

// Creates the first admin account, but only if no admin exists yet, using
// ADMIN_EMAIL and ADMIN_PASSWORD from the server's environment settings.
// After the first start, ADMIN_PASSWORD can (and should) be deleted from
// Render: only the hash stays in the database.
export async function seedAdminIfMissing() {
  if ((await Admin.countDocuments()) > 0) {
    console.log("Admin account exists");
    return;
  }

  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";

  if (!email || !password) {
    console.warn(
      "No admin account yet. Set ADMIN_EMAIL and ADMIN_PASSWORD in Render to create one."
    );
    return; // not fatal: the public website keeps working
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    console.warn("ADMIN_EMAIL is not a valid email address. Admin not created.");
    return;
  }

  const problem = checkPasswordProblem(password, email);
  if (problem) {
    console.warn(`ADMIN_PASSWORD rejected: ${problem} Admin not created.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  await Admin.create({ email, passwordHash });
  console.log(`Admin account created for ${email}`);
}
