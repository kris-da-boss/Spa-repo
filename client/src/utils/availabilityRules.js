import { addDays, fromDateKey, toDateKey } from "./dates.js";

// Decides which calendar days look available, using the rules the SERVER
// sent us (`settings`). This only greys days out for the visitor's benefit;
// the server still checks everything again when a booking is made.

// The last day that can be booked
export function lastBookableDate(settings) {
  return addDays(fromDateKey(settings.today), settings.bookingWindowDays);
}

export function getDateStatus(date, settings) {
  const key = toDateKey(date);

  if (key < settings.today) return { available: false, reason: "past" };
  if (key > toDateKey(lastBookableDate(settings))) {
    return { available: false, reason: "too-far" };
  }
  if (settings.closedWeekdays.includes(date.getDay())) {
    return { available: false, reason: "closed" };
  }
  if (settings.blockedDates.includes(key)) {
    return { available: false, reason: "blocked" };
  }

  return { available: true };
}
