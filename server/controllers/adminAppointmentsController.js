import Appointment from "../models/Appointment.js";
import { getSettings } from "../utils/settings.js";
import { nowInZone, isValidDateKey, timeToMinutes } from "../utils/time.js";
import { computeSlots } from "../utils/slots.js";
import { getOccupiedCells } from "../utils/availability.js";
import { buildBookingTimes } from "../utils/bookingTimes.js";
import { parseListQuery } from "../utils/listQuery.js";
import { toAdminAppointment } from "../utils/adminShape.js";
import { NEXT_STATUSES, canTransition, buildStatusUpdate } from "../utils/transitions.js";
import { makeEmailJob, reminderSchedule } from "../utils/emailJobs.js";

const objectIdText = /^[a-f0-9]{24}$/i; // what a database id looks like

// GET /api/admin/appointments?status=&range=&from=&to=&q=&page=&limit=
export async function listAppointments(req, res) {
  const settings = await getSettings();
  const today = nowInZone(settings.timezone).dateKey;

  const parsed = parseListQuery(req.query, today);
  if (parsed.error) return res.status(400).json({ message: parsed.error });

  const { filter, sort, page, limit } = parsed;

  const [items, total] = await Promise.all([
    Appointment.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Appointment.countDocuments(filter),
  ]);

  res.json({
    items: items.map(toAdminAppointment),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    today,
  });
}

// PATCH /api/admin/appointments/:id/status   { status: "confirmed" | "cancelled" | "completed" }
export async function updateAppointmentStatus(req, res) {
  const { id } = req.params;
  const next = typeof req.body?.status === "string" ? req.body.status : "";

  if (!objectIdText.test(id)) {
    return res.status(404).json({ message: "Appointment not found." });
  }
  if (!NEXT_STATUSES.includes(next)) {
    return res
      .status(400)
      .json({ message: "Please choose confirmed, cancelled or completed." });
  }

  const appointment = await Appointment.findById(id).lean();
  if (!appointment) {
    return res.status(404).json({ message: "Appointment not found." });
  }

  if (!canTransition(appointment.status, next)) {
    return res.status(409).json({
      code: "INVALID_TRANSITION",
      message: `A ${appointment.status} booking cannot be changed to ${next}.`,
    });
  }

  if (next === "completed" && new Date(appointment.startsAt) > new Date()) {
    return res.status(409).json({
      code: "NOT_STARTED",
      message: "This appointment has not started yet, so it cannot be marked completed.",
    });
  }

  // One atomic step: only change it if it is STILL in the status we just
  // looked at (so two people clicking at once cannot clash).
  const now = new Date();
  const setFields = buildStatusUpdate(next, now);
  const update = { $set: setFields };
  const jobs = [];

  if (next === "confirmed") {
    jobs.push(makeEmailJob("confirmed", `confirmed:${appointment._id}`, now));
    const version = appointment.reminderVersion || 0;
    jobs.push(makeEmailJob("reminder", `reminder:${appointment._id}:${version}`, reminderSchedule(appointment.startsAt), version));
  }

  if (next === "cancelled") {
    jobs.push(makeEmailJob("cancelled", `cancelled:${appointment._id}`, now));
  }

  if (jobs.length) update.$push = { emailJobs: { $each: jobs } };

  const updated = await Appointment.findOneAndUpdate(
    { _id: id, status: appointment.status },
    update,
    { new: true }
  ).lean();

  if (!updated) {
    return res.status(409).json({
      code: "CHANGED",
      message: "This booking was just changed by someone else. Please refresh.",
    });
  }

  res.json(toAdminAppointment(updated));
}

// ---------------------------------------------------------------------------
// Moving a booking to another date or time

const timeText = /^([01]\d|2[0-3]):[0-5]\d$/;

// The times this booking could move to on a given date.
// The booking's OWN current time counts as free for it (otherwise it could
// never move 30 minutes later, because it would clash with itself).
// The owner may also move bookings inside the usual notice period and
// further ahead than customers can book.
async function slotsForMove(appointment, dateKey) {
  const settings = await getSettings();
  const now = nowInZone(settings.timezone);
  const adminSettings = { ...settings, minNoticeMinutes: 0, bookingWindowDays: 365 };

  const occupiedCells = await getOccupiedCells(dateKey, appointment.therapist);
  for (const cell of appointment.cells) occupiedCells.delete(cell);

  const result = computeSlots({
    dateKey,
    durationMinutes: appointment.serviceSnapshot.duration,
    settings: adminSettings,
    occupiedCells,
    now,
    therapist: appointment.therapist,
  });

  return { settings, result };
}

// Only bookings that still hold a time can be moved
function movable(appointment) {
  return appointment && ["pending", "confirmed"].includes(appointment.status) && appointment.holdsSlot;
}

// GET /api/admin/appointments/:id/availability?date=2026-12-24
export async function getMoveAvailability(req, res) {
  const { id } = req.params;
  const date = typeof req.query.date === "string" ? req.query.date : "";

  if (!objectIdText.test(id)) {
    return res.status(404).json({ message: "Appointment not found." });
  }
  if (!isValidDateKey(date)) {
    return res.status(400).json({ message: "Please choose a valid date." });
  }

  const appointment = await Appointment.findById(id).lean();
  if (!appointment) return res.status(404).json({ message: "Appointment not found." });
  if (!movable(appointment)) {
    return res.status(409).json({ message: "This booking can no longer be moved." });
  }

  const { result } = await slotsForMove(appointment, date);
  res.json({ date, available: result.available, reason: result.reason ?? null, slots: result.slots });
}

// PATCH /api/admin/appointments/:id/reschedule   { date, time }
export async function rescheduleAppointment(req, res) {
  const { id } = req.params;
  const date = typeof req.body?.date === "string" ? req.body.date.trim() : "";
  const time = typeof req.body?.time === "string" ? req.body.time.trim() : "";

  if (!objectIdText.test(id)) {
    return res.status(404).json({ message: "Appointment not found." });
  }
  if (!isValidDateKey(date) || !timeText.test(time)) {
    return res.status(400).json({ message: "Please choose a valid date and time." });
  }

  const appointment = await Appointment.findById(id).lean();
  if (!appointment) return res.status(404).json({ message: "Appointment not found." });
  if (!movable(appointment)) {
    return res.status(409).json({ message: "This booking can no longer be moved." });
  }

  if (date === appointment.date && timeToMinutes(time) === appointment.startMinutes) {
    return res.status(400).json({ message: "That is already the booked time. Please choose a different one." });
  }

  // The friendly check
  const { settings, result } = await slotsForMove(appointment, date);
  if (!result.slots.includes(time)) {
    return res.status(409).json({
      code: "SLOT_UNAVAILABLE",
      message: "That time is not available. Please choose another.",
    });
  }

  const times = buildBookingTimes({
    dateKey: date,
    time,
    durationMinutes: appointment.serviceSnapshot.duration,
    settings,
    therapist: appointment.therapist,
  });

  // The real guard: the unique index on `cells` refuses the change if anyone
  // took an overlapping time a moment ago.
  try {
    const nextRescheduleCount = (appointment.rescheduleCount || 0) + 1;
    const nextReminderVersion = (appointment.reminderVersion || 0) + 1;
    const now = new Date();
    const jobs = [makeEmailJob("rescheduled", `rescheduled:${appointment._id}:${nextRescheduleCount}`, now)];
    if (appointment.status === "confirmed") {
      jobs.push(makeEmailJob(
        "reminder",
        `reminder:${appointment._id}:${nextReminderVersion}`,
        reminderSchedule(times.startsAt),
        nextReminderVersion
      ));
    }

    const updated = await Appointment.findOneAndUpdate(
      { _id: id, status: appointment.status, holdsSlot: true },
      {
        $set: {
          date,
          startMinutes: times.startMinutes,
          endMinutes: times.endMinutes,
          startsAt: times.startsAt,
          cells: times.cells,
          rescheduledAt: now,
          reminderVersion: nextReminderVersion,
        },
        $inc: { rescheduleCount: 1 },
        $push: { emailJobs: { $each: jobs } },
      },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(409).json({
        code: "CHANGED",
        message: "This booking was just changed by someone else. Please refresh.",
      });
    }

    return res.json(toAdminAppointment(updated));
  } catch (err) {
    const slotTaken =
      err.code === 11000 &&
      (err.keyPattern?.cells !== undefined || String(err.message).includes("cells_1"));
    if (slotTaken) {
      return res.status(409).json({
        code: "SLOT_UNAVAILABLE",
        message: "Sorry, someone just booked that time. Please choose another.",
      });
    }
    throw err;
  }
}
