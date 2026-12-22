import Appointment from "../models/Appointment.js";
import { getSettings } from "../utils/settings.js";
import { nowInZone } from "../utils/time.js";
import { buildTotals } from "../utils/stats.js";
import { toAdminAppointment } from "../utils/adminShape.js";

const ACTIVE = ["pending", "confirmed"]; // bookings that still hold a time

// GET /api/admin/stats  ->  the numbers for the dashboard
export async function getStats(req, res) {
  const settings = await getSettings();
  const today = nowInZone(settings.timezone).dateKey; // the spa's "today"
  const now = new Date();

  // Four separate questions to the database, asked at the same time
  const [grouped, upcoming, todayCount, next] = await Promise.all([
    Appointment.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Appointment.countDocuments({ status: { $in: ACTIVE }, startsAt: { $gte: now } }),
    Appointment.countDocuments({ status: { $in: ACTIVE }, date: today }),
    Appointment.find({ status: { $in: ACTIVE }, startsAt: { $gte: now } })
      .sort({ startsAt: 1 })
      .limit(5)
      .lean(),
  ]);

  res.json({
    totals: buildTotals(grouped),
    upcoming,
    today: { date: today, count: todayCount },
    next: next.map(toAdminAppointment),
  });
}
