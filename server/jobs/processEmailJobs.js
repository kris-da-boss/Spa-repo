import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Appointment from "../models/Appointment.js";
import { sendAppointmentEmail } from "../utils/email.js";

const now = new Date();
const staleLock = new Date(now.getTime() - 10 * 60 * 1000);
const MAX_ATTEMPTS = 5;

async function releaseStaleJobs() {
  await Appointment.updateMany(
    { emailJobs: { $elemMatch: { status: "sending", lockedAt: { $lt: staleLock } } } },
    { $set: { "emailJobs.$[job].status": "pending", "emailJobs.$[job].lockedAt": null } },
    { arrayFilters: [{ "job.status": "sending", "job.lockedAt": { $lt: staleLock } }] }
  );
}

async function markJob(appointmentId, key, values) {
  await Appointment.updateOne(
    { _id: appointmentId, "emailJobs.key": key },
    { $set: Object.fromEntries(Object.entries(values).map(([field, value]) => [`emailJobs.$[job].${field}`, value])) },
    { arrayFilters: [{ "job.key": key }] }
  );
}

async function processOne(appointment, job) {
  const claimed = await Appointment.findOneAndUpdate(
    {
      _id: appointment._id,
      emailJobs: { $elemMatch: { key: job.key, status: "pending", scheduledAt: { $lte: new Date() } } },
    },
    {
      $set: {
        "emailJobs.$[job].status": "sending",
        "emailJobs.$[job].lockedAt": new Date(),
      },
    },
    {
      new: true,
      arrayFilters: [{ "job.key": job.key, "job.status": "pending", "job.scheduledAt": { $lte: new Date() } }],
    }
  ).lean();

  if (!claimed) return;

  // Read the latest appointment again after claiming. This catches a customer
  // cancellation or admin reschedule that happened while the job was claimed.
  const latest = await Appointment.findById(claimed._id).lean();
  const currentJob = latest?.emailJobs.find((item) => item.key === job.key);
  if (!latest || !currentJob) return;

  // A reminder belongs only to the current confirmed appointment time.
  if (
    currentJob.type === "reminder" &&
    (latest.status !== "confirmed" || currentJob.reminderVersion !== latest.reminderVersion)
  ) {
    await markJob(latest._id, job.key, { status: "cancelled", lockedAt: null });
    return;
  }

  try {
    await sendAppointmentEmail(latest, currentJob);
    await markJob(claimed._id, job.key, {
      status: "sent",
      sentAt: new Date(),
      lockedAt: null,
      lastError: "",
    });
    console.log(`[email-job] sent ${job.type} for ${latest.reference}`);
  } catch (error) {
    const attempts = (currentJob.attempts || 0) + 1;
    const failed = attempts >= MAX_ATTEMPTS;
    const delayMs = Math.min(60 * 60 * 1000, 60 * 1000 * (2 ** attempts));
    await markJob(claimed._id, job.key, {
      status: failed ? "failed" : "pending",
      attempts,
      scheduledAt: new Date(Date.now() + delayMs),
      lockedAt: null,
      lastError: String(error.message || error).slice(0, 500),
    });
    console.error(`[email-job] ${failed ? "permanently failed" : "will retry"} ${job.type} for ${latest.reference}: ${error.message}`);
  }
}

async function main() {
  try {
    await connectDB();
    await releaseStaleJobs();

    const dueAppointments = await Appointment.find({
      emailJobs: { $elemMatch: { status: "pending", scheduledAt: { $lte: new Date() } } },
    })
      .sort({ startsAt: 1 })
      .limit(100)
      .lean();

    let processed = 0;
    for (const appointment of dueAppointments) {
      const dueJobs = appointment.emailJobs
        .filter((job) => job.status === "pending" && new Date(job.scheduledAt) <= new Date())
        .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
      for (const job of dueJobs) {
        await processOne(appointment, job);
        processed += 1;
      }
    }

    console.log(`[email-job] run complete; checked ${dueAppointments.length} appointments and ${processed} due jobs`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error("[email-job] run failed:", error);
  process.exitCode = 1;
});
