import { isValidDateKey } from "./time.js";

export const STATUSES = ["pending", "confirmed", "cancelled", "completed"];
const RANGES = ["upcoming", "today", "past", "all"];

// Query values from a web address can be text, lists or objects.
// We only accept plain text, so nobody can smuggle in database operators.
const asString = (value) => (typeof value === "string" ? value : "");

// "a.b*" -> "a\.b\*", so what the admin types is searched literally
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function clampInt(value, fallback, min, max) {
  const number = Number.parseInt(asString(value), 10);
  if (Number.isNaN(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

// Turns the address's ?status=...&range=... into a database filter.
// `todayKey` is the spa's date today, like "2026-12-22".
// Returns { error } or { filter, sort, page, limit }.
export function parseListQuery(query, todayKey) {
  const status = asString(query.status);
  if (status && !STATUSES.includes(status)) return { error: "Unknown status." };

  const range = asString(query.range) || "all";
  if (!RANGES.includes(range)) return { error: "Unknown date range." };

  const from = asString(query.from);
  const to = asString(query.to);
  if (from && !isValidDateKey(from)) return { error: "The 'from' date is not valid." };
  if (to && !isValidDateKey(to)) return { error: "The 'to' date is not valid." };
  if (from && to && from > to) return { error: "'From' must not be after 'To'." };

  const q = asString(query.q).trim().slice(0, 60);

  const filter = {};
  if (status) filter.status = status;

  // Exact dates (from/to) win over the quick ranges
  const customRange = Boolean(from || to);
  if (customRange) {
    filter.date = {};
    if (from) filter.date.$gte = from;
    if (to) filter.date.$lte = to;
  } else if (range === "upcoming") {
    filter.date = { $gte: todayKey };
  } else if (range === "today") {
    filter.date = todayKey;
  } else if (range === "past") {
    filter.date = { $lt: todayKey };
  }

  if (q) {
    const pattern = new RegExp(escapeRegex(q), "i"); // "i" = ignore capital letters
    filter.$or = [
      { "customer.name": pattern },
      { "customer.email": pattern },
      { "customer.phone": pattern },
      { reference: pattern },
    ];
  }

  // Soonest first when looking ahead, newest first when looking back
  const lookingAhead = !customRange && (range === "upcoming" || range === "today");
  const wanted = asString(query.sort);
  const direction = wanted === "asc" ? 1 : wanted === "desc" ? -1 : lookingAhead ? 1 : -1;

  return {
    filter,
    sort: { startsAt: direction, _id: direction },
    page: clampInt(query.page, 1, 1, 100000),
    limit: clampInt(query.limit, 20, 1, 50),
  };
}
