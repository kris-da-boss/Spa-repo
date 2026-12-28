import Appointment from "../models/Appointment.js";
import Service from "../models/Service.js";
import { validateBookingRequest, validateLookupRequest } from "../utils/validation.js";
import { getCancellationStatus } from "../utils/cancellation.js";
import { notifyBookingCreated, notifyCancelled } from "../utils/notifications.js";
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

// One customer (by email or phone number) may hold at most this many upcoming
// bookings. It stops one person, or a script, from filling the whole diary.
const MAX_UPCOMING_BOOKINGS_PER_CUSTOMER = 3;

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

  // 2b. Is this customer already holding too many upcoming bookings?
  const upcoming = await Appointment.countDocuments({
    status: { $in: ["pending", "confirmed"] },
    startsAt: { $gt: new Date() },
    $or: [
      { "customer.email": data.customer.email },
      { "customer.phone": data.customer.phone },
    ],
  });
  if (upcoming >= MAX_UPCOMING_BOOKINGS_PER_CUSTOMER) {
    return res.status(429).json({
      code: "TOO_MANY_BOOKINGS",
      message: `You already have ${MAX_UPCOMING_BOOKINGS_PER_CUSTOMER} upcoming bookings. Please cancel one, or contact us to book more.`,
    });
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

    // Emails go out in the background: they never delay or break the booking
    notifyBookingCreated(appointment.toObject());

    return res.status(201).json(toPublicBooking(appointment));
  } catch (err) {
    if (isSlotTakenError(err)) return slotGone(res);
    throw err; // anything else becomes a clean 500 via the error handler
  }
}

// ---------------------------------------------------------------------------
// Finding and cancelling an existing booking.
// The customer proves it is theirs by giving BOTH the reference and the email
// address they booked with. If either is wrong we say the same thing, so
// nobody can use this to find out which references exist.

const notFound = (res) =>
  res.status(404).json({
    message:
      "We couldn't find a booking with those details. Please check your reference and email address.",
  });

// Check the request and fetch the matching appointment (or answer and return null)
async function findOwnBooking(req, res) {
  const { errors, data } = validateLookupRequest(req.body);
  if (Object.keys(errors).length > 0) {
    res.status(400).json({ message: "Please check your details.", errors });
    return null;
  }

  const appointment = await Appointment.findOne({
    reference: data.reference,
    "customer.email": data.email,
  }).lean();

  if (!appointment) {
    notFound(res);
    return null;
  }
  return appointment;
}

// POST /api/appointments/lookup  { reference, email }
export async function lookupAppointment(req, res) {
  const appointment = await findOwnBooking(req, res);
  if (!appointment) return;

  const settings = await getSettings();
  const cancellation = getCancellationStatus(appointment, settings);

  res.set("Cache-Control", "no-store");
  res.json({
    ...toPublicBooking(appointment),
    canCancel: cancellation.canCancel,
    cancellationNoticeHours: cancellation.noticeHours,
    cancelBlockedReason: cancellation.canCancel ? null : cancellation.reason,
  });
}

// POST /api/appointments/cancel  { reference, email }
export async function cancelAppointment(req, res) {
  const appointment = await findOwnBooking(req, res);
  if (!appointment) return;

  const settings = await getSettings();
  const cancellation = getCancellationStatus(appointment, settings);

  if (!cancellation.canCancel) {
    const messages = {
      "too-late": `Online cancellation closes ${cancellation.noticeHours} hours before your appointment. Please contact us directly.`,
      started: "This appointment has already started.",
      "not-active": "This booking is no longer active.",
    };
    return res.status(403).json({
      code: cancellation.reason === "too-late" ? "TOO_LATE" : "NOT_CANCELLABLE",
      message: messages[cancellation.reason],
    });
  }

  // One atomic step: only cancel if it is STILL active. This frees its time
  // (holdsSlot false removes it from the unique index) and cannot happen twice.
  const updated = await Appointment.findOneAndUpdate(
    { _id: appointment._id, status: { $in: ["pending", "confirmed"] }, holdsSlot: true },
    {
      $set: {
        status: "cancelled",
        holdsSlot: false,
        cancelledAt: new Date(),
        cancelledBy: "customer",
      },
    },
    { new: true }
  ).lean();

  if (!updated) {
    return res.status(409).json({
      code: "NOT_CANCELLABLE",
      message: "This booking has already been cancelled.",
    });
  }

  notifyCancelled(updated, "customer");

  res.json({
    ...toPublicBooking(updated),
    canCancel: false,
    cancellationNoticeHours: cancellation.noticeHours,
    cancelBlockedReason: "not-active",
  });
}
