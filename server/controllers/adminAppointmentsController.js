import Appointment from "../models/Appointment.js";
import { getSettings } from "../utils/settings.js";
import { nowInZone } from "../utils/time.js";
import { parseListQuery } from "../utils/listQuery.js";
import { toAdminAppointment } from "../utils/adminShape.js";
import { NEXT_STATUSES, canTransition, buildStatusUpdate } from "../utils/transitions.js";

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
  const updated = await Appointment.findOneAndUpdate(
    { _id: id, status: appointment.status },
    { $set: buildStatusUpdate(next, new Date()) },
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
