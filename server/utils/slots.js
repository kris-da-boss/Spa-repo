import { addDaysToKey, dayOfWeek, timeToMinutes, minutesToTime } from "./time.js";

// The day is split into 15-minute "cells". Every appointment occupies a
// run of cells, and the database refuses two appointments that share one.
export const CELL_MINUTES = 15;

// The cells used by something starting at `startMinutes` and lasting
// `lengthMinutes` (we pass treatment length + buffer).
// Example: 10:00 for 75 minutes -> cells 40, 41, 42, 43, 44
export function cellsFor({ therapist, dateKey, startMinutes, lengthMinutes }) {
  const first = Math.floor(startMinutes / CELL_MINUTES);
  const last = Math.ceil((startMinutes + lengthMinutes) / CELL_MINUTES) - 1;

  const cells = [];
  for (let i = first; i <= last; i++) {
    cells.push(`${therapist}:${dateKey}:${i}`);
  }
  return cells;
}

// Can anything be booked on this date at all?
//   `settings` are the spa's rules, `now` is { dateKey, minutes } in spa time.
export function getDateStatus(dateKey, settings, now) {
  if (dateKey < now.dateKey) return { available: false, reason: "past" };

  if (dateKey > addDaysToKey(now.dateKey, settings.bookingWindowDays)) {
    return { available: false, reason: "too-far" };
  }

  const hours = settings.weeklyHours.find((h) => h.day === dayOfWeek(dateKey));
  if (!hours || !hours.open) return { available: false, reason: "closed" };

  if (settings.blockedDates.includes(dateKey)) {
    return { available: false, reason: "blocked" };
  }

  return { available: true, hours };
}

// Every start time a customer could pick on this date.
//   durationMinutes: how long the treatment is
//   occupiedCells:   a Set of cells other appointments already hold
export function computeSlots({
  dateKey,
  durationMinutes,
  settings,
  occupiedCells,
  now,
  therapist = "main",
}) {
  const status = getDateStatus(dateKey, settings, now);
  if (!status.available) return { available: false, reason: status.reason, slots: [] };

  const opens = timeToMinutes(status.hours.opens);
  const closes = timeToMinutes(status.hours.closes);
  const isToday = dateKey === now.dateKey;
  const earliestToday = now.minutes + settings.minNoticeMinutes;

  const slots = [];

  // Try every possible start, as long as the treatment finishes by closing time
  for (
    let start = opens;
    start + durationMinutes <= closes;
    start += settings.slotIntervalMinutes
  ) {
    if (isToday && start < earliestToday) continue; // too soon from now

    const cells = cellsFor({
      therapist,
      dateKey,
      startMinutes: start,
      lengthMinutes: durationMinutes + settings.bufferMinutes,
    });

    if (cells.some((cell) => occupiedCells.has(cell))) continue; // clashes

    slots.push(minutesToTime(start));
  }

  return { available: true, slots };
}
