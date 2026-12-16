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
