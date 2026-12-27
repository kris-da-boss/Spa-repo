import { emailEnabled, sendEmail } from "../utils/email.js";
import { renderTestEmail } from "../utils/emailTemplates.js";
import { getLastReminderRun } from "../utils/reminders.js";
import { business } from "../config/business.js";

const notifyAddress = () =>
  process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL || business.email;

// GET /api/admin/email/status  -> is email set up, and are reminders running?
export async function emailStatus(req, res) {
  res.json({
    enabled: emailEnabled(),
    fromAddress: process.env.EMAIL_FROM_ADDRESS || null,
    notifyTo: notifyAddress(),
    timerConfigured: Boolean(process.env.CRON_SECRET && process.env.CRON_SECRET.length >= 16),
    shortReminder: (process.env.SHORT_REMINDER || "on").toLowerCase() !== "off",
    lastReminderRun: getLastReminderRun(),
  });
}

// POST /api/admin/email/test  -> send a test email to the owner
export async function sendTest(req, res) {
  if (!emailEnabled()) {
    return res.status(503).json({ message: "Email is not set up yet. Check the settings on Render." });
  }

  const { subject, html, text } = renderTestEmail();
  try {
    await sendEmail({ to: notifyAddress(), subject, html, text });
  } catch (err) {
    console.error("Test email failed:", err.message);
    return res.status(502).json({
      message: "The email service refused the message. Check the API key and the verified sender address.",
    });
  }
  res.json({ sent: true, to: notifyAddress() });
}
