// Decides whether a customer may cancel online right now.
// (The admin can always cancel from the dashboard, in Phase 8.)

export const DEFAULT_NOTICE_HOURS = 24;

// `appointment` needs { status, startsAt }; `settings` may hold cancellationNoticeHours.
export function getCancellationStatus(appointment, settings, nowMs = Date.now()) {
  const noticeHours = settings.cancellationNoticeHours ?? DEFAULT_NOTICE_HOURS;

  if (!["pending", "confirmed"].includes(appointment.status)) {
    return { canCancel: false, reason: "not-active", noticeHours };
  }

  const msUntilStart = new Date(appointment.startsAt).getTime() - nowMs;

  if (msUntilStart <= 0) {
    return { canCancel: false, reason: "started", noticeHours };
  }
  if (msUntilStart < noticeHours * 60 * 60 * 1000) {
    return { canCancel: false, reason: "too-late", noticeHours };
  }

  return { canCancel: true, noticeHours };
}
