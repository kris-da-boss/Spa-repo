import { createHash, timingSafeEqual } from "node:crypto";
import { processReminders } from "../utils/reminders.js";

// Compare two secrets without leaking how many characters matched
function sameSecret(supplied, expected) {
  const a = createHash("sha256").update(String(supplied)).digest();
  const b = createHash("sha256").update(String(expected)).digest();
  return timingSafeEqual(a, b);
}

// GET or POST /api/cron/reminders
// Called every few minutes by an outside timer (cron-job.org). It both wakes
// the sleeping server and runs the reminder check.
//   Send the secret as the header  x-cron-secret: <secret>
//   or as the address  ?key=<secret>
export async function runReminders(req, res) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) {
    return res.status(503).json({ message: "The timer is not set up yet." });
  }

  const supplied =
    req.get("x-cron-secret") || (typeof req.query.key === "string" ? req.query.key : "");

  if (!supplied || !sameSecret(supplied, secret)) {
    return res.status(401).json({ message: "Not allowed." });
  }

  const summary = await processReminders({ source: "outside timer" });
  res.set("Cache-Control", "no-store");
  res.json(summary);
}
