// SAMPLE availability rules, used only while the site has no backend.
// In Phases 7 and 9 these rules move to the database and the admin dashboard
// (opening days, hours, blocked dates), and the BACKEND becomes the final judge.

import { business } from "../config/business.js";
import {
  addDays,
  fromDateKey,
  minutesToTimeKey,
  startOfToday,
  toDateKey,
} from "../utils/dates.js";

// ---- Rules (the admin will edit these later) --------------------------------
export const bookingWindowDays = 60; // how far ahead customers may book
export const openMinutes = 9 * 60; // opens at 9:00 AM
export const closeMinutes = 19 * 60; // closes at 7:00 PM
export const slotIntervalMinutes = 30; // a new start time every 30 minutes
export const bufferMinutes = 15; // breathing space around each appointment
export const minNoticeMinutes = 60; // no bookings starting in the next hour

// Dates the spa is closed for a special reason (sample holidays)
export const sampleBlockedDates = ["2026-12-25", "2026-12-26", "2027-01-01"];

// ---- Dates ---------------------------------------------------------------------
export function lastBookableDate() {
  return addDays(startOfToday(), bookingWindowDays);
}

// Is the spa closed every week on this day? (0 = Sunday ... 6 = Saturday)
function isClosedWeekday(dayNumber) {
  const entry = business.openingHours.find((h) => h.day === dayNumber);
  return !entry || entry.time === "Closed";
}

// Can a customer book anything on this date?
export function getDateStatus(date) {
  const today = startOfToday();

  if (date < today) return { available: false, reason: "past" };
  if (date > lastBookableDate()) return { available: false, reason: "too-far" };
  if (isClosedWeekday(date.getDay())) return { available: false, reason: "closed" };
  if (sampleBlockedDates.includes(toDateKey(date)))
    return { available: false, reason: "blocked" };

  return { available: true };
}

// ---- Time slots -------------------------------------------------------------------

// A repeatable "random" number from some text, so the same date always
// gets the same pretend bookings.
function hash(text) {
  let h = 0;
  for (const char of text) h = (h * 31 + char.charCodeAt(0)) >>> 0;
  return h;
}

// PRETEND appointments other customers already have on a date.
// Each is { start, end } in minutes since midnight.
function sampleBookings(dateKey) {
  return Array.from({ length: 4 }, (_, i) => {
    const start = openMinutes + (hash(`${dateKey}-s${i}`) % 16) * 30; // 9:00 to 16:30
    const length = hash(`${dateKey}-d${i}`) % 2 === 0 ? 60 : 90;
    return { start, end: start + length };
  });
}

// Every start time a customer could pick on this date for a treatment
// of `duration` minutes. Returns [{ time: "09:00" }, ...]
export function getSlotsForDate(dateKey, duration) {
  if (!getDateStatus(fromDateKey(dateKey)).available) return [];

  const booked = sampleBookings(dateKey);
  const now = new Date();
  const isToday = dateKey === toDateKey(now);
  const earliestToday = now.getHours() * 60 + now.getMinutes() + minNoticeMinutes;

  const slots = [];

  // Try each possible start time, as long as the treatment finishes before closing
  for (
    let start = openMinutes;
    start + duration <= closeMinutes;
    start += slotIntervalMinutes
  ) {
    if (isToday && start < earliestToday) continue; // too soon

    const end = start + duration;

    // Two appointments clash when each one starts before the other finishes
    // (with the buffer added around them).
    const clashes = booked.some(
      (b) => start < b.end + bufferMinutes && b.start < end + bufferMinutes
    );

    if (!clashes) slots.push({ time: minutesToTimeKey(start) });
  }

  return slots;
}
