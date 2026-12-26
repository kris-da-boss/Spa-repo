import mongoose from "mongoose";

const dateText = /^\d{4}-\d{2}-\d{2}$/;

export const APPOINTMENT_STATUSES = ["pending", "confirmed", "cancelled", "completed"];

const emailJobSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    type: {
      type: String,
      enum: ["booking_received", "confirmed", "cancelled", "rescheduled", "reminder"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "sending", "sent", "failed", "cancelled"],
      default: "pending",
    },
    scheduledAt: { type: Date, default: Date.now },
    attempts: { type: Number, default: 0 },
    lockedAt: { type: Date, default: null },
    sentAt: { type: Date, default: null },
    lastError: { type: String, default: "" },
    reminderVersion: { type: Number, default: null },
  },
  { _id: false }
);

const appointmentSchema = new mongoose.Schema(
  {
    // What the customer quotes, like "SPA-K7M2QX"
    reference: { type: String, required: true, unique: true, uppercase: true },

    // Which treatment, plus a copy of its details AT THE TIME OF BOOKING, so
    // that later price changes never rewrite history.
    service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    serviceSnapshot: {
      slug: { type: String, required: true },
      name: { type: String, required: true },
      duration: { type: Number, required: true },
      price: { type: Number, required: true },
    },

    // Version 1 has one therapist. The field exists so more can be added later.
    therapist: { type: String, default: "main" },

    // WHEN. We store the spa-local date as text and the times as "minutes since
    // midnight", which makes the clash maths simple and immune to time zones.
    date: { type: String, required: true, match: dateText },
    startMinutes: { type: Number, required: true, min: 0, max: 1439 },
    endMinutes: { type: Number, required: true, min: 1, max: 1440 }, // when the treatment ends
    // The exact moment it starts (for reminders and sorting)
    startsAt: { type: Date, required: true },

    customer: {
      name: { type: String, required: true, trim: true, maxlength: 80 },
      email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
      phone: { type: String, required: true, trim: true, maxlength: 20 },
      notes: { type: String, trim: true, maxlength: 300, default: "" },
    },

    status: { type: String, enum: APPOINTMENT_STATUSES, default: "pending" },

    // THE DOUBLE-BOOKING GUARD (explained in the lesson):
    // the 15-minute blocks this appointment occupies, e.g.
    //   ["main:2026-12-21:40", "main:2026-12-21:41", ...]
    cells: { type: [String], default: [] },
    // true while the appointment holds its time; false once cancelled
    holdsSlot: { type: Boolean, default: true },

    cancelledAt: { type: Date, default: null },
    cancelledBy: { type: String, enum: ["customer", "admin"] }, // who cancelled it

    // Set when the owner moves the booking to another time
    rescheduledAt: { type: Date },
    rescheduleCount: { type: Number, default: 0 },

    // Durable notification outbox. Jobs live with the appointment so booking
    // changes and notification requests can be written in the same DB update.
    emailJobs: { type: [emailJobSchema], default: [] },
    reminderVersion: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// THE RULE THE DATABASE ENFORCES: no two appointments that hold a slot may
// share any cell. On an array field, MongoDB's unique index applies to every
// item in the array across all documents, so two overlapping bookings can
// never both be saved, even when two customers click at the same instant.
appointmentSchema.index(
  { cells: 1 },
  { unique: true, partialFilterExpression: { holdsSlot: true } }
);

// Handy lookups: all bookings on a day, and upcoming bookings by status
appointmentSchema.index({ date: 1, startMinutes: 1 });
appointmentSchema.index({ status: 1, startsAt: 1 });

export default mongoose.model("Appointment", appointmentSchema);
