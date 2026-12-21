import Appointment from "../models/Appointment.js";

// Every cell already taken on a date, as a Set for fast lookups.
// Cancelled appointments have holdsSlot = false, so they are ignored.
export async function getOccupiedCells(dateKey, therapist = "main") {
  const appointments = await Appointment.find({
    date: dateKey,
    therapist,
    holdsSlot: true,
  })
    .select("cells")
    .lean();

  return new Set(appointments.flatMap((a) => a.cells));
}
