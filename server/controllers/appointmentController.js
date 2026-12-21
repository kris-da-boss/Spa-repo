import Appointment from "../models/Appointment.js";
import Service from "../models/Service.js";
import { validateBookingRequest } from "../utils/validation.js";
import { nowInZone, timeToMinutes, minutesToTime } from "../utils/time.js";
import { cellsFor, computeSlots } from "../utils/slots.js";
import { getSettings } from "../utils/settings.js";
import { getOccupiedCells } from "../utils/availability.js";
import { makeReference } from "../utils/reference.js";

const THERAPIST = "main"; // version 1 has a single therapist

// The shape we send back to the website (never the raw database document)
function toPublicBooking(appointment) {
  return {
    reference: appointment.reference,
    status: appointment.status,
    createdAt: appointment.createdAt,
    serviceSlug: appointment.serviceSnapshot.slug,
    date: appointment.date,
    time: minutesToTime(appointment.startMinutes),
    service: {
      name: appointment.serviceSnapshot.name,
      duration: appointment.serviceSnapshot.duration,
      price: appointment.serviceSnapshot.price,
    },
    customer: {
      name: appointment.customer.name,
      email: appointment.customer.email,
      phone: appointment.customer.phone,
      notes: appointment.customer.notes,
    },
  };
}

// Is this the database telling us that a cell is already taken?
function isSlotTakenError(err) {
  return (
    err.code === 11000 &&
    (err.keyPattern?.cells !== undefined || String(err.message).includes("cells_1"))
  );
}

// Save, and if (very rarely) the random reference already exists, try a new one.
async function saveWithNewReference(buildDocument) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await Appointment.create(buildDocument(makeReference()));
    } catch (err) {
      const referenceClash = err.code === 11000 && err.keyPattern?.reference !== undefined;
      if (!referenceClash) throw err; // a different problem: let the caller handle it
    }
  }
  throw new Error("Could not create a unique booking reference");
}

const slotGone = (res) =>
  res.status(409).json({
    code: "SLOT_UNAVAILABLE",
    message:
      "Sorry, that time is no longer available. Please choose another time.",
  });

// POST /api/appointments
export async function createAppointment(req, res) {
  // 1. Check the request. Never trust the browser.
  const { errors, data } = validateBookingRequest(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Please check your details.", errors });
  }

  // 2. Find the treatment
  const service = await Service.findOne({ slug: data.serviceSlug, active: true }).lean();
  if (!service) {
    return res.status(404).json({ message: "That treatment is not available." });
  }

  // 3. The FINAL availability check, using the same rules that built the list
  const settings = await getSettings();
  const now = nowInZone(settings.timezone);
  const occupiedCells = await getOccupiedCells(data.date, THERAPIST);

  const { slots } = computeSlots({
    dateKey: data.date,
    durationMinutes: service.duration,
    settings,
    occupiedCells,
    now,
    therapist: THERAPIST,
  });

  if (!slots.includes(data.time)) return slotGone(res);

  // 4. Work out exactly what this booking occupies
  const startMinutes = timeToMinutes(data.time);
  const endMinutes = startMinutes + service.duration;
  const startsAt = new Date(`${data.date}T${data.time}:00${settings.utcOffset}`);

  const cells = cellsFor({
    therapist: THERAPIST,
    dateKey: data.date,
    startMinutes,
    lengthMinutes: service.duration + settings.bufferMinutes,
  });

  // 5. Save. The database's unique index on `cells` is the real guard: if
  //    another customer grabbed an overlapping time a split second ago, this
  //    save is REFUSED, even though the check above said it was free.
  try {
    const appointment = await saveWithNewReference((reference) => ({
      reference,
      service: service._id,
      serviceSnapshot: {
        slug: service.slug,
        name: service.name,
        duration: service.duration,
        price: service.price,
      },
      therapist: THERAPIST,
      date: data.date,
      startMinutes,
      endMinutes,
      startsAt,
      customer: data.customer,
      cells,
      status: "pending",
      holdsSlot: true,
    }));

    return res.status(201).json(toPublicBooking(appointment));
  } catch (err) {
    if (isSlotTakenError(err)) return slotGone(res);
    throw err; // anything else becomes a clean 500 via the error handler
  }
}
