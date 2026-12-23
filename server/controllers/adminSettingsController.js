import BusinessSettings from "../models/BusinessSettings.js";
import Appointment from "../models/Appointment.js";
import { getSettings } from "../utils/settings.js";
import { nowInZone } from "../utils/time.js";
import { validateSettingsInput } from "../utils/settingsValidation.js";
import { findConflicts } from "../utils/conflicts.js";

function toAdminSettings(s) {
  return {
    timezone: s.timezone,
    weeklyHours: [...s.weeklyHours]
      .sort((a, b) => a.day - b.day)
      .map((h) => ({ day: h.day, open: h.open, opens: h.opens, closes: h.closes })),
    slotIntervalMinutes: s.slotIntervalMinutes,
    bufferMinutes: s.bufferMinutes,
    minNoticeMinutes: s.minNoticeMinutes,
    bookingWindowDays: s.bookingWindowDays,
    cancellationNoticeHours: s.cancellationNoticeHours ?? 24,
    blockedDates: s.blockedDates,
  };
}

// Upcoming bookings that do not fit the given settings
async function upcomingConflicts(settings) {
  const today = nowInZone(settings.timezone).dateKey;

  const upcoming = await Appointment.find({
    status: { $in: ["pending", "confirmed"] },
    date: { $gte: today },
  })
    .select("reference date startMinutes endMinutes customer.name serviceSnapshot.name")
    .limit(500)
    .lean();

  return findConflicts(upcoming, settings);
}

// GET /api/admin/settings
export async function getAdminSettings(req, res) {
  const settings = await getSettings();
  res.json({ settings: toAdminSettings(settings), conflicts: await upcomingConflicts(settings) });
}

// PATCH /api/admin/settings
export async function updateAdminSettings(req, res) {
  const { errors, data } = validateSettingsInput(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Please check the settings.", errors });
  }
  if (Object.keys(data).length === 0) {
    return res.status(400).json({ message: "Nothing to change." });
  }

  const updated = await BusinessSettings.findOneAndUpdate(
    { key: "main" },
    { $set: data },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) return res.status(404).json({ message: "Settings not found." });

  res.json({ settings: toAdminSettings(updated), conflicts: await upcomingConflicts(updated) });
}
