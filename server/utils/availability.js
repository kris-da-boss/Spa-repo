import Appointment from "../models/Appointment.js";
import Block from "../models/Block.js";

// Every cell already taken on a date, as a Set for fast lookups: by bookings
// (cancelled ones have holdsSlot = false, so they are ignored) AND by time
// the owner has blocked off.
export async function getOccupiedCells(dateKey, therapist = "main") {
  const [appointments, blocks] = await Promise.all([
    Appointment.find({ date: dateKey, therapist, holdsSlot: true }).select("cells").lean(),
    Block.find({ date: dateKey, therapist }).select("cells").lean(),
  ]);

  return new Set([...appointments, ...blocks].flatMap((item) => item.cells));
}
