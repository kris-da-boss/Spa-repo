import mongoose from "mongoose";

const timeText = /^([01]\d|2[0-3]):[0-5]\d$/; // "09:00", "18:30" ...
const dateText = /^\d{4}-\d{2}-\d{2}$/; // "2026-12-25"

// Opening hours for one day of the week
const dayHoursSchema = new mongoose.Schema(
  {
    day: { type: Number, required: true, min: 0, max: 6 }, // 0 = Sunday ... 6 = Saturday
    open: { type: Boolean, default: true }, // false means closed all day
    opens: { type: String, match: timeText, default: "09:00" },
    closes: { type: String, match: timeText, default: "19:00" },
  },
  { _id: false }
);

// The spa's booking rules. There is only ever ONE of these documents
// (the "settings"), and the admin dashboard edits it in Phase 9.
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true }, // marks the single document

    // Times are always worked out in the spa's own time zone, never the
    // server's. Lagos has no daylight saving, so its offset never changes.
    timezone: { type: String, default: "Africa/Lagos" },
    utcOffset: { type: String, default: "+01:00" },

    weeklyHours: { type: [dayHoursSchema], default: [] },

    slotIntervalMinutes: { type: Number, default: 30, min: 5, max: 120 },
    bufferMinutes: { type: Number, default: 15, min: 0, max: 120 },
    minNoticeMinutes: { type: Number, default: 60, min: 0 },
    // Customers may cancel online up to this many hours before their appointment
    cancellationNoticeHours: { type: Number, default: 24, min: 0 },
    bookingWindowDays: { type: Number, default: 60, min: 1, max: 365 },

    // Whole days the spa is closed (holidays and so on)
    blockedDates: [{ type: String, match: dateText }],
  },
  { timestamps: true }
);

export default mongoose.model("BusinessSettings", settingsSchema);
