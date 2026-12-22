import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import { BCRYPT_COST } from "../utils/seedAdmin.js";

const SESSION_HOURS = 8; // how long a login lasts

// When the email does not exist we still run a password check against this
// fake hash, so the response takes the same time either way. Otherwise an
// attacker could measure the delay to learn which emails are real admins.
let dummyHash;
async function getDummyHash() {
  dummyHash ??= await bcrypt.hash("not-a-real-password", BCRYPT_COST);
  return dummyHash;
}

// POST /api/admin/login  { email, password }  ->  { token, expiresIn, admin }
export async function login(req, res) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    return res.status(503).json({ message: "Admin login is not set up yet." });
  }

  const { email, password } = req.body || {};

  // Plain text only, and not absurdly long (very long inputs waste server time)
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    email.length > 120 ||
    password.length > 200
  ) {
    return res.status(400).json({ message: "Please enter your email and password." });
  }

  const admin = await Admin.findOne({ email: email.trim().toLowerCase() }).select(
    "+passwordHash"
  );

  const passwordOk = await bcrypt.compare(
    password,
    admin ? admin.passwordHash : await getDummyHash()
  );

  // The SAME message whether the email or the password was wrong
  if (!admin || !passwordOk) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  await Admin.updateOne({ _id: admin._id }, { lastLoginAt: new Date() });

  // The token is a signed note saying "this is admin <id>, valid for 8 hours".
  // Only our secret can produce a valid signature, so it cannot be forged.
  const token = jwt.sign({ sub: admin._id.toString(), role: "admin" }, secret, {
    expiresIn: `${SESSION_HOURS}h`,
    algorithm: "HS256",
  });

  res.set("Cache-Control", "no-store");
  res.json({
    token,
    expiresIn: SESSION_HOURS * 60 * 60,
    admin: { email: admin.email, name: admin.name },
  });
}

// GET /api/admin/me  (needs a valid token) -> who am I signed in as?
export async function me(req, res) {
  res.set("Cache-Control", "no-store");
  res.json({ email: req.admin.email, name: req.admin.name });
}
