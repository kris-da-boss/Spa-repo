// SAMPLE availability rules, used only while the site has no backend.
// In Phases 7 and 9 these rules move to the database and the admin dashboard
// (opening days, blocked dates), and the backend becomes the final judge.

import { business } from "../config/business.js";
import { addDays, startOfToday, toDateKey } from "../utils/dates.js";

// How far ahead customers may book
export const bookingWindowDays = 60;

// Dates the spa is closed for a special reason (sample holidays)
export const sampleBlockedDates = ["2026-12-25", "2026-12-26", "2027-01-01"];

// The last day that can be booked
export function lastBookableDate() {
  return addDays(startOfToday(), bookingWindowDays);
}

// Is the spa closed every week on this day? (0 = Sunday ... 6 = Saturday)
function isClosedWeekday(dayNumber) {
  const entry = business.openingHours.find((h) => h.day === dayNumber);
  return !entry || entry.time === "Closed";
}

// Can a customer book anything on this date?
// Returns { available: true } or { available: false, reason: "..." }
export function getDateStatus(date) {
  const today = startOfToday();

  if (date < today) return { available: false, reason: "past" };
  if (date > lastBookableDate()) return { available: false, reason: "too-far" };
  if (isClosedWeekday(date.getDay())) return { available: false, reason: "closed" };
  if (sampleBlockedDates.includes(toDateKey(date)))
    return { available: false, reason: "blocked" };

  return { available: true };
}
