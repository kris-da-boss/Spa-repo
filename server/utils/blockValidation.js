import { isValidDateKey, timeToMinutes } from "./time.js";

const timeText = /^([01]\d|2[0-3]):[0-5]\d$/;

// Do two stretches of time overlap? ([start, end) means: includes start, excludes end)
export function overlaps(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

// Checks the "block some time" form. `todayKey` is the spa's date today.
export function validateBlockInput(body, todayKey) {
  const errors = {};

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { errors: { body: "Please send the details." }, data: null };
  }

  const date = typeof body.date === "string" ? body.date.trim() : "";
  if (!isValidDateKey(date)) errors.date = "Please choose a valid date.";
  else if (date < todayKey) errors.date = "You can only block today or a future date.";

  const start = typeof body.start === "string" ? body.start.trim() : "";
  const end = typeof body.end === "string" ? body.end.trim() : "";
  let startMinutes;
  let endMinutes;

  if (!timeText.test(start)) errors.start = "Please choose a start time.";
  else startMinutes = timeToMinutes(start);

  if (!timeText.test(end)) errors.end = "Please choose an end time.";
  else endMinutes = timeToMinutes(end);

  if (startMinutes !== undefined && startMinutes % 15 !== 0) {
    errors.start = "Times must be on the quarter hour (like 13:00 or 13:15).";
  }
  if (endMinutes !== undefined && endMinutes % 15 !== 0) {
    errors.end = "Times must be on the quarter hour (like 13:00 or 13:15).";
  }
  if (!errors.start && !errors.end && endMinutes <= startMinutes) {
    errors.end = "The end time must be after the start time.";
  }

  let reason = "";
  if (body.reason !== undefined && body.reason !== null) {
    if (typeof body.reason !== "string" || body.reason.trim().length > 80) {
      errors.reason = "Please keep the reason under 80 characters.";
    } else {
      reason = body.reason.trim();
    }
  }

  if (Object.keys(errors).length > 0) return { errors, data: null };
  return { errors: {}, data: { date, startMinutes, endMinutes, reason } };
}

// Which existing bookings fall inside the stretch being blocked?
export function findAppointmentConflicts(appointments, startMinutes, endMinutes) {
  return appointments.filter((a) =>
    overlaps(a.startMinutes, a.endMinutes, startMinutes, endMinutes)
  );
}
