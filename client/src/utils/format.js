// Small helpers for showing prices and durations.

// 25000 -> "₦25,000"
export function formatPrice(amount) {
  return `₦${amount.toLocaleString("en-US")}`;
}

// 60 -> "60 min", 75 -> "75 min"
export function formatDuration(minutes) {
  return `${minutes} min`;
}
