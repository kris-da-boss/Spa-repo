// Date helpers for the booking calendar.
//
// We store a date as a text key like "2026-12-18" (year-month-day).
// IMPORTANT: we build dates from their parts instead of using new Date("2026-12-18"),
// because that form is read as midnight UTC and can land on the wrong day
// in some time zones. Building from parts always means "that day, here".

export function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function fromDateKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// "2026-12-18" -> "Friday 18 December 2026"
export function formatLongDate(key) {
  return fromDateKey(key).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// A Date -> "December 2026"
export function formatMonthYear(date) {
  return date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

// ---- Times of day --------------------------------------------------------
// We store a time as text like "13:30" and do maths with "minutes since midnight"
// (13:30 is 13 x 60 + 30 = 810).

// 810 -> "13:30"
export function minutesToTimeKey(totalMinutes) {
  const h = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const m = String(totalMinutes % 60).padStart(2, "0");
  return `${h}:${m}`;
}

// "13:30" -> 810
export function timeKeyToMinutes(key) {
  const [h, m] = key.split(":").map(Number);
  return h * 60 + m;
}

// "13:30" -> "1:30 PM"
export function formatTimeKey(key) {
  const minutes = timeKeyToMinutes(key);
  const h24 = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, "0");
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m} ${suffix}`;
}

// ("09:00", 60) -> "9:00 AM to 10:00 AM"
export function formatTimeRange(startKey, durationMinutes) {
  const endKey = minutesToTimeKey(timeKeyToMinutes(startKey) + durationMinutes);
  return `${formatTimeKey(startKey)} to ${formatTimeKey(endKey)}`;
}

// "2026-12-22" -> "Tue 22 Dec"
export function formatShortDate(key) {
  return fromDateKey(key).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
