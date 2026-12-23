import { isValidDateKey, timeToMinutes } from "./time.js";

// Checks the opening hours and booking rules the admin sends.
// Only fields that were sent are checked, so a partial update works.

const timeText = /^([01]\d|2[0-3]):[0-5]\d$/;
const isInt = (v) => Number.isInteger(v);

export function validateSettingsInput(body) {
  const errors = {};
  const data = {};

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { errors: { body: "Please send the settings." }, data: null };
  }
  const has = (key) => Object.prototype.hasOwnProperty.call(body, key);

  // ---- opening hours: exactly seven days, each one once ----
  if (has("weeklyHours")) {
    const hours = body.weeklyHours;
    const days = Array.isArray(hours) ? hours.map((h) => h?.day) : [];
    const sevenDays =
      Array.isArray(hours) &&
      hours.length === 7 &&
      [0, 1, 2, 3, 4, 5, 6].every((d) => days.includes(d));

    if (!sevenDays) {
      errors.weeklyHours = "Please provide opening hours for all seven days.";
    } else {
      const cleaned = [];
      for (const h of hours) {
        const label = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][h.day];
        if (typeof h.open !== "boolean" || !timeText.test(h.opens ?? "") || !timeText.test(h.closes ?? "")) {
          errors.weeklyHours = `Please check the times for ${label}.`;
          break;
        }
        const opens = timeToMinutes(h.opens);
        const closes = timeToMinutes(h.closes);
        if (opens % 15 !== 0 || closes % 15 !== 0) {
          errors.weeklyHours = `${label}: times must be on the quarter hour (like 09:00 or 09:15).`;
          break;
        }
        if (h.open && closes - opens < 30) {
          errors.weeklyHours = `${label}: closing time must be at least 30 minutes after opening.`;
          break;
        }
        cleaned.push({ day: h.day, open: h.open, opens: h.opens, closes: h.closes });
      }
      if (!errors.weeklyHours) data.weeklyHours = cleaned.sort((a, b) => a.day - b.day);
    }
  }

  // ---- numbers, each with its allowed range ----
  const numberRules = [
    ["slotIntervalMinutes", "Time between start times", 15, 120, 15],
    ["bufferMinutes", "Break between appointments", 0, 120, 5],
    ["minNoticeMinutes", "Minimum notice", 0, 10080, 1],
    ["bookingWindowDays", "How far ahead customers can book", 1, 365, 1],
    ["cancellationNoticeHours", "Cancellation notice", 0, 168, 1],
  ];
  for (const [key, label, min, max, multiple] of numberRules) {
    if (!has(key)) continue;
    const v = body[key];
    if (!isInt(v) || v < min || v > max || v % multiple !== 0) {
      errors[key] =
        multiple > 1
          ? `${label} must be between ${min} and ${max}, in steps of ${multiple}.`
          : `${label} must be a whole number between ${min} and ${max}.`;
    } else {
      data[key] = v;
    }
  }

  // ---- blocked dates ----
  if (has("blockedDates")) {
    const list = body.blockedDates;
    if (
      !Array.isArray(list) ||
      list.length > 400 ||
      list.some((d) => typeof d !== "string" || !isValidDateKey(d))
    ) {
      errors.blockedDates = "Blocked dates must be a list of real dates.";
    } else {
      data.blockedDates = [...new Set(list)].sort();
    }
  }

  if (Object.keys(errors).length > 0) return { errors, data: null };
  return { errors: {}, data };
}
