// Everything the booking pages ask of the server. These are REAL requests now.
import { apiGet, apiPost } from "./api.js";

// Which start times are free on a date for a treatment?
// -> { date, service, duration, available, slots: ["09:00", "09:30", ...] }
export function getAvailableSlots({ date, serviceSlug, signal }) {
  const query = `date=${encodeURIComponent(date)}&service=${encodeURIComponent(serviceSlug)}`;
  return apiGet(`/api/availability?${query}`, { signal });
}

// The rules the calendar needs: today (spa time), closed weekdays, blocked dates...
export function getBookingSettings(options) {
  return apiGet("/api/settings/public", options);
}

// Save a booking.
// payload: { serviceSlug, date, time, customer: { name, email, phone, notes } }
// Throws an ApiError if the server refuses (for example status 409 when the
// time was just taken).
export function createBooking(payload) {
  return apiPost("/api/appointments", payload);
}

// Find a booking. The customer must give the reference AND the email they used.
// -> the booking, plus { canCancel, cancellationNoticeHours, cancelBlockedReason }
export function lookupBooking({ reference, email }) {
  return apiPost("/api/appointments/lookup", { reference, email });
}

// Cancel a booking (the server re-checks the details and the 24-hour rule).
export function cancelBooking({ reference, email }) {
  return apiPost("/api/appointments/cancel", { reference, email });
}
