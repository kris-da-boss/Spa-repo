// Helpers for dates and times that do not depend on the server's time zone.
//
// A date is text like "2026-12-21". A time of day is "minutes since midnight"
// (09:30 is 570) or text like "09:30". Because we never use the server's own
// clock for calendar days, it does not matter that Render runs in UTC.

// Is this a real calendar date written as YYYY-MM-DD? ("2026-02-30" is not.)
export function isValidDateKey(key) {
  if (typeof key !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

function keyFromUTCDate(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// "2026-12-21" plus 3 days -> "2026-12-24"
export function addDaysToKey(key, days) {
  const [y, m, d] = key.split("-").map(Number);
  return keyFromUTCDate(new Date(Date.UTC(y, m - 1, d + days)));
}

// Which day of the week is this date? 0 = Sunday ... 6 = Saturday
export function dayOfWeek(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

// "09:30" -> 570
export function timeToMinutes(text) {
  const [h, m] = text.split(":").map(Number);
  return h * 60 + m;
}

// 570 -> "09:30"
export function minutesToTime(total) {
  const h = String(Math.floor(total / 60)).padStart(2, "0");
  const m = String(total % 60).padStart(2, "0");
  return `${h}:${m}`;
}

// What day and time is it RIGHT NOW in the spa's own time zone?
// Returns { dateKey: "2026-12-20", minutes: 845 }
export function nowInZone(timeZone) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const get = (type) => parts.find((p) => p.type === type).value;

  return {
    dateKey: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}
