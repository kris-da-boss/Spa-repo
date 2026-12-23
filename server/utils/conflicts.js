import { dayOfWeek, timeToMinutes, minutesToTime } from "./time.js";

// After the owner changes the opening hours or blocks a date, some existing
// bookings might no longer fit. This lists them, so the owner can move or
// cancel them (we never change a customer's booking automatically).
//   appointments: upcoming pending/confirmed bookings
//   settings:     the NEW settings
export function findConflicts(appointments, settings) {
  const hoursByDay = new Map(settings.weeklyHours.map((h) => [h.day, h]));
  const conflicts = [];

  for (const a of appointments) {
    const hours = hoursByDay.get(dayOfWeek(a.date));
    let reason = null;

    if (settings.blockedDates.includes(a.date)) {
      reason = "The spa is closed on this date.";
    } else if (!hours || !hours.open) {
      reason = "The spa is closed on this day of the week.";
    } else if (
      a.startMinutes < timeToMinutes(hours.opens) ||
      a.endMinutes > timeToMinutes(hours.closes)
    ) {
      reason = "Outside the opening hours.";
    }

    if (reason) {
      conflicts.push({
        id: String(a._id),
        reference: a.reference,
        date: a.date,
        time: minutesToTime(a.startMinutes),
        customerName: a.customer.name,
        service: a.serviceSnapshot.name,
        reason,
      });
    }
  }

  return conflicts;
}
