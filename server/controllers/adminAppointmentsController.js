import Appointment from "../models/Appointment.js";
import { getSettings } from "../utils/settings.js";
import { nowInZone } from "../utils/time.js";
import { parseListQuery } from "../utils/listQuery.js";
import { toAdminAppointment } from "../utils/adminShape.js";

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
