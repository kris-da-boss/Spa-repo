import Appointment from "../models/Appointment.js";
import { emailEnabled } from "./email.js";
import { sendReminderEmail } from "./notifications.js";
import { getSettings } from "./settings.js";
import { nowInZone } from "./time.js";

const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;
const MAX_ATTEMPTS = 3; // give up on a reminder after 3 failed sends

const shortReminderOn = () => (process.env.SHORT_REMINDER || "on").toLowerCase() !== "off";

// Is a reminder due for this appointment RIGHT NOW? Returns "h24", "h3" or null.
// This is a pure function (no database), so the rules are easy to test.
//
//   h24: when the appointment is between 3 and 24 hours away
//   h3:  when it is between 30 minutes and 3 hours away
//
// A reminder is skipped if it would have been due BEFORE the booking was made
// or moved (someone booking for tomorrow morning doesn't need a "24 hour"
// reminder five minutes after booking).
export function reminderDue(a, nowMs, { shortReminder = true } = {}) {
  const start = new Date(a.startsAt).getTime();
  const untilStart = start - nowMs;

  const lastChange = Math.max(
    new Date(a.createdAt).getTime(),
    a.rescheduledAt ? new Date(a.rescheduledAt).getTime() : 0
  );

  if (
    !a.reminder24SentAt &&
    (a.reminder24Attempts || 0) < MAX_ATTEMPTS &&
    untilStart <= 24 * HOUR &&
    untilStart > 3 * HOUR &&
    start - 24 * HOUR >= lastChange
  ) {
    return "h24";
  }

  if (
    shortReminder &&
    !a.reminder3SentAt &&
    (a.reminder3Attempts || 0) < MAX_ATTEMPTS &&
    untilStart <= 3 * HOUR &&
    untilStart > 30 * MINUTE &&
    start - 3 * HOUR >= lastChange
  ) {
    return "h3";
  }

  return null;
}

let lastRun = null; // remembered so the admin can see the job is working
export const getLastReminderRun = () => lastRun;

// Look for appointments that need a reminder and send them.
// Safe to run as often as you like, and from several places at once:
// each reminder is CLAIMED in the database before it is sent, and only one
// run can win a claim, so nobody is ever reminded twice.
//   The options can be replaced in tests.
export async function processReminders({
  now = new Date(),
  model = Appointment,
  send = sendReminderEmail,
  enabled = emailEnabled,
  source = "scheduler",
  todayKey,
  shortReminder = shortReminderOn(),
} = {}) {
  const summary = { checked: 0, sent: 0, skipped: 0, failed: 0, emailEnabled: enabled() };

  if (!summary.emailEnabled) {
    lastRun = { at: now.toISOString(), source, ...summary };
    return summary; // email is not set up: touch nothing, so reminders are not "used up"
  }

  const nowMs = now.getTime();
  const today = todayKey ?? nowInZone((await getSettings()).timezone).dateKey;

  const candidates = await model
    .find({
      status: { $in: ["pending", "confirmed"] },
      holdsSlot: true,
      startsAt: { $gt: now, $lte: new Date(nowMs + 24 * HOUR) },
      $or: [{ reminder24SentAt: null }, { reminder3SentAt: null }],
    })
    .limit(300)
    .lean();

  summary.checked = candidates.length;

  for (const a of candidates) {
    const kind = reminderDue(a, nowMs, { shortReminder });
    if (!kind) {
      summary.skipped++;
      continue;
    }

    const sentField = kind === "h24" ? "reminder24SentAt" : "reminder3SentAt";
    const attemptsField = kind === "h24" ? "reminder24Attempts" : "reminder3Attempts";

    // CLAIM it. This only succeeds if the reminder has not been claimed yet,
    // and the booking is still active and still at the same time.
    const claimed = await model
      .findOneAndUpdate(
        {
          _id: a._id,
          [sentField]: null,
          status: { $in: ["pending", "confirmed"] },
          holdsSlot: true,
          startsAt: a.startsAt,
        },
        { $set: { [sentField]: now }, $inc: { [attemptsField]: 1 } },
        { new: true }
      )
      .lean();

    if (!claimed) {
      summary.skipped++; // someone else got it, or the booking changed
      continue;
    }

    try {
      await send(claimed, kind, today);
      summary.sent++;
    } catch (err) {
      // Release the claim so the next run can try again (up to 3 attempts)
      await model.updateOne({ _id: a._id }, { $set: { [sentField]: null } });
      summary.failed++;
      console.error(`Reminder (${kind}) for ${a.reference} failed: ${err.message}`);
    }
  }

  lastRun = { at: now.toISOString(), source, ...summary };
  return summary;
}
