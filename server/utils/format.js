// Dates and money, written for people. Dates are plain "2026-12-24" text, so
// we format them in UTC to make sure the day can never shift.

export function formatDateLong(dateKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// 840 -> "2:00 PM"
export function formatTime12(totalMinutes) {
  const h24 = Math.floor(totalMinutes / 60);
  const m = String(totalMinutes % 60).padStart(2, "0");
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m} ${h24 >= 12 ? "PM" : "AM"}`;
}

export const formatNaira = (amount) => `₦${amount.toLocaleString("en-US")}`;
