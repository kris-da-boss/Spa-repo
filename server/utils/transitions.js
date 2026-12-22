// The rules for moving a booking from one status to another.
//
//   pending ──> confirmed ──> completed
//      └──────────┴──────────> cancelled
//
// Cancelled and completed bookings are final.

const RULES = {
  confirmed: ["pending"], // can only confirm a pending booking
  cancelled: ["pending", "confirmed"],
  completed: ["confirmed"], // must be confirmed first
};

export const NEXT_STATUSES = Object.keys(RULES);

export function canTransition(current, next) {
  return RULES[next]?.includes(current) ?? false;
}

// What to write to the database for each new status
export function buildStatusUpdate(next, now = new Date()) {
  if (next === "cancelled") {
    return {
      status: "cancelled",
      holdsSlot: false, // frees the time for other customers
      cancelledAt: now,
      cancelledBy: "admin",
    };
  }
  return { status: next };
}
