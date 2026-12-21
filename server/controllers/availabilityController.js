import Service from "../models/Service.js";
import { isValidDateKey, nowInZone } from "../utils/time.js";
import { computeSlots } from "../utils/slots.js";
import { getSettings } from "../utils/settings.js";
import { getOccupiedCells } from "../utils/availability.js";

// GET /api/availability?date=2026-12-21&service=full-body-massage
// Answers: which start times are free on that day for that treatment?
export async function getAvailability(req, res) {
  const { date, service: slug } = req.query;

  // req.query can contain objects or lists, so we insist on plain text
  if (!isValidDateKey(date)) {
    return res.status(400).json({ message: "Please provide a valid date as YYYY-MM-DD." });
  }
  if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) {
    return res.status(400).json({ message: "Please provide a valid service." });
  }

  const service = await Service.findOne({ slug, active: true })
    .select("slug duration")
    .lean();

  if (!service) {
    return res.status(404).json({ message: "Service not found" });
  }

  const settings = await getSettings();
  const now = nowInZone(settings.timezone);
  const occupiedCells = await getOccupiedCells(date);

  const result = computeSlots({
    dateKey: date,
    durationMinutes: service.duration,
    settings,
    occupiedCells,
    now,
  });

  // Availability changes by the second, so it must never be cached
  res.set("Cache-Control", "no-store");
  res.json({ date, service: service.slug, duration: service.duration, ...result });
}

// GET /api/settings/public
// What the website's calendar needs to grey out unavailable days.
export async function getPublicSettings(req, res) {
  const settings = await getSettings();
  const now = nowInZone(settings.timezone);

  res.set("Cache-Control", "public, max-age=30");
  res.json({
    timezone: settings.timezone,
    today: now.dateKey, // the spa's "today", not the visitor's phone's
    bookingWindowDays: settings.bookingWindowDays,
    minNoticeMinutes: settings.minNoticeMinutes,
    closedWeekdays: settings.weeklyHours.filter((h) => !h.open).map((h) => h.day),
    blockedDates: settings.blockedDates,
  });
}
