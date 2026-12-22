import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

// Put this in front of any route that only the owner may use.
// It expects the header   Authorization: Bearer <token>
export async function requireAdmin(req, res, next) {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      return res.status(503).json({ message: "Admin login is not set up yet." });
    }

    const [scheme, token] = (req.headers.authorization || "").split(" ");
    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ message: "Please sign in." });
    }

    let payload;
    try {
      // Only accept the one algorithm we use, so a forged token can't pick a weaker one
      payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
    } catch {
      return res
        .status(401)
        .json({ message: "Your session has expired. Please sign in again." });
    }

    if (payload.role !== "admin") {
      return res.status(401).json({ message: "Please sign in." });
    }

    // The account must still exist (so deleting an admin locks them out at once)
    const admin = await Admin.findById(payload.sub).select("email name");
    if (!admin) {
      return res.status(401).json({ message: "Please sign in." });
    }

    req.admin = admin;
    res.set("Cache-Control", "no-store"); // admin data must never be cached
    next();
  } catch (err) {
    next(err); // a database problem, for example
  }
}
