import { timeToMinutes } from "./time.js";
import { cellsFor } from "./slots.js";

// Everything the database needs to know about WHEN a booking happens:
// its start and end (minutes since midnight), the exact moment it starts,
// and the 15-minute cells it occupies (the double-booking guard).
export function buildBookingTimes({ dateKey, time, durationMinutes, settings, therapist = "main" }) {
  const startMinutes = timeToMinutes(time);

  return {
    startMinutes,
    endMinutes: startMinutes + durationMinutes,
    // e.g. "2026-12-24T14:00:00+01:00": the offset makes this the right moment worldwide
    startsAt: new Date(`${dateKey}T${time}:00${settings.utcOffset}`),
    cells: cellsFor({
      therapist,
      dateKey,
      startMinutes,
      lengthMinutes: durationMinutes + settings.bufferMinutes,
    }),
  };
}
