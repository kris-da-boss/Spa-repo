import { processReminders } from "../utils/reminders.js";

// Checks for due reminders every 5 minutes while the server is awake.
// (On Render's free plan the server sleeps when nobody visits, so an
// outside timer, see /api/cron/reminders, also wakes it up and runs this.)
let running = false; // stops two runs overlapping

async function run(source) {
  if (running) return;
  running = true;
  try {
    const summary = await processReminders({ source });
    if (summary.sent > 0 || summary.failed > 0) console.log("Reminders:", summary);
  } catch (err) {
    console.error("Reminder job failed:", err.message);
  } finally {
    running = false;
  }
}

export function startReminderScheduler() {
  setTimeout(() => run("scheduler"), 30 * 1000).unref(); // first check, 30 seconds after start
  setInterval(() => run("scheduler"), 5 * 60 * 1000).unref();
  console.log("Reminder scheduler started (every 5 minutes)");
}
