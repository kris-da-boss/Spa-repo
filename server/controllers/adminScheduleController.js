import Appointment from "../models/Appointment.js";
import Block from "../models/Block.js";
import { getSettings } from "../utils/settings.js";
import {
  nowInZone,
  isValidDateKey,
  dayOfWeek,
  addDaysToKey,
  minutesToTime,
} from "../utils/time.js";
import { cellsFor } from "../utils/slots.js";
import { toAdminAppointment } from "../utils/adminShape.js";
import { validateBlockInput, findAppointmentConflicts, overlaps } from "../utils/blockValidation.js";

const objectIdText = /^[a-f0-9]{24}$/i;
const monthText = /^\d{4}-(0[1-9]|1[0-2])$/;
const THERAPIST = "main";

function toBlock(b) {
  return {
    id: String(b._id),
    date: b.date,
    start: minutesToTime(b.startMinutes),
    end: minutesToTime(b.endMinutes),
    startMinutes: b.startMinutes,
    endMinutes: b.endMinutes,
    reason: b.reason || "",
  };
}

// Is the spa closed on this date, and why? (or null when it is open)
function closedReason(dateKey, settings) {
  if (settings.blockedDates.includes(dateKey)) return "closed-date";
  const hours = settings.weeklyHours.find((h) => h.day === dayOfWeek(dateKey));
  if (!hours || !hours.open) return "closed-day";
  return null;
}

// GET /api/admin/schedule?date=2026-12-24  ->  everything about one day
export async function getDaySchedule(req, res) {
  const date = typeof req.query.date === "string" ? req.query.date : "";
  if (!isValidDateKey(date)) {
    return res.status(400).json({ message: "Please choose a valid date." });
  }

  const settings = await getSettings();
  const now = nowInZone(settings.timezone);
  const reason = closedReason(date, settings);
  const hours = settings.weeklyHours.find((h) => h.day === dayOfWeek(date));

  const [appointments, blocks] = await Promise.all([
    Appointment.find({ date, status: { $in: ["pending", "confirmed", "completed"] } })
      .sort({ startMinutes: 1 })
      .lean(),
    Block.find({ date }).sort({ startMinutes: 1 }).lean(),
  ]);

  res.json({
    date,
    today: now.dateKey,
    hours: reason
      ? { open: false, reason }
      : { open: true, opens: hours.opens, closes: hours.closes },
    appointments: appointments.map(toAdminAppointment),
    blocks: blocks.map(toBlock),
  });
}

// GET /api/admin/schedule/month?month=2026-12  ->  what each day looks like (for the calendar)
export async function getMonthOverview(req, res) {
  const month = typeof req.query.month === "string" ? req.query.month : "";
  if (!monthText.test(month)) {
    return res.status(400).json({ message: "Please choose a valid month." });
  }

  const first = `${month}-01`;
  const settings = await getSettings();
  const now = nowInZone(settings.timezone);

  // Every date of the month
  const dates = [];
  for (let d = first; d.startsWith(month); d = addDaysToKey(d, 1)) dates.push(d);
  const last = dates[dates.length - 1];

  const [counts, blockedDays] = await Promise.all([
    Appointment.aggregate([
      {
        $match: {
          date: { $gte: first, $lte: last },
          status: { $in: ["pending", "confirmed"] },
        },
      },
      { $group: { _id: "$date", count: { $sum: 1 } } },
    ]),
    Block.distinct("date", { date: { $gte: first, $lte: last } }),
  ]);

  res.json({
    month,
    today: now.dateKey,
    counts: Object.fromEntries(counts.map((c) => [c._id, c.count])),
    blockedTimeDays: blockedDays,
    closedDates: dates.filter((d) => closedReason(d, settings)),
  });
}

// POST /api/admin/blocks   { date, start, end, reason }
export async function createBlock(req, res) {
  const settings = await getSettings();
  const today = nowInZone(settings.timezone).dateKey;

  const { errors, data } = validateBlockInput(req.body, today);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Please check the details.", errors });
  }

  const { date, startMinutes, endMinutes, reason } = data;

  // Existing bookings inside this stretch: refuse and name them
  const bookings = await Appointment.find({
    date,
    holdsSlot: true,
    status: { $in: ["pending", "confirmed"] },
  }).lean();

  const clashing = findAppointmentConflicts(bookings, startMinutes, endMinutes);
  if (clashing.length > 0) {
    return res.status(409).json({
      code: "HAS_BOOKINGS",
      message:
        "There are bookings in that time. Move or cancel them first, then block the time.",
      conflicts: clashing.map((a) => ({
        reference: a.reference,
        customerName: a.customer.name,
        service: a.serviceSnapshot.name,
        time: minutesToTime(a.startMinutes),
        endTime: minutesToTime(a.endMinutes),
      })),
    });
  }

  const sameDay = await Block.find({ date }).lean();
  if (sameDay.length >= 50) {
    return res.status(409).json({ message: "That day has too many blocks already." });
  }
  if (sameDay.some((b) => overlaps(b.startMinutes, b.endMinutes, startMinutes, endMinutes))) {
    return res.status(409).json({ message: "Part of that time is already blocked." });
  }

  const created = await Block.create({
    date,
    startMinutes,
    endMinutes,
    reason,
    therapist: THERAPIST,
    cells: cellsFor({
      therapist: THERAPIST,
      dateKey: date,
      startMinutes,
      lengthMinutes: endMinutes - startMinutes,
    }),
  });

  res.status(201).json(toBlock(created.toObject()));
}

// DELETE /api/admin/blocks/:id
export async function deleteBlock(req, res) {
  if (!objectIdText.test(req.params.id)) {
    return res.status(404).json({ message: "Block not found." });
  }
  const deleted = await Block.findByIdAndDelete(req.params.id).lean();
  if (!deleted) return res.status(404).json({ message: "Block not found." });
  res.json({ deleted: true });
}
