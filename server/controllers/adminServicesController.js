import Service from "../models/Service.js";
import Appointment from "../models/Appointment.js";
import { validateServiceInput } from "../utils/serviceValidation.js";

const objectIdText = /^[a-f0-9]{24}$/i;

// What the admin sees for a service
function toAdminService(s, bookingCount = 0) {
  return {
    id: String(s._id),
    slug: s.slug,
    name: s.name,
    summary: s.summary,
    description: s.description,
    benefits: s.benefits,
    expect: s.expect,
    duration: s.duration,
    price: s.price,
    image: s.image ?? null,
    video: s.video ?? null,
    poster: s.poster ?? null,
    featured: s.featured,
    active: s.active,
    sortOrder: s.sortOrder,
    bookingCount,
  };
}

const isDuplicateKey = (err) => err.code === 11000;

// GET /api/admin/services  (every service, including hidden ones)
export async function listServices(req, res) {
  const [services, counts] = await Promise.all([
    Service.find().sort({ sortOrder: 1 }).lean(),
    Appointment.aggregate([{ $group: { _id: "$service", count: { $sum: 1 } } }]),
  ]);
  const countById = new Map(counts.map((c) => [String(c._id), c.count]));

  res.json(services.map((s) => toAdminService(s, countById.get(String(s._id)) ?? 0)));
}

// GET /api/admin/services/:id
export async function getService(req, res) {
  if (!objectIdText.test(req.params.id)) {
    return res.status(404).json({ message: "Service not found." });
  }
  const service = await Service.findById(req.params.id).lean();
  if (!service) return res.status(404).json({ message: "Service not found." });

  const bookingCount = await Appointment.countDocuments({ service: service._id });
  res.json(toAdminService(service, bookingCount));
}

// POST /api/admin/services
export async function createService(req, res) {
  const { errors, data } = validateServiceInput(req.body, { creating: true });
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Please check the details.", errors });
  }

  // New services go to the end of the list
  const last = await Service.findOne().sort({ sortOrder: -1 }).select("sortOrder").lean();

  try {
    const created = await Service.create({ ...data, sortOrder: (last?.sortOrder ?? 0) + 1 });
    res.status(201).json(toAdminService(created.toObject(), 0));
  } catch (err) {
    if (isDuplicateKey(err)) {
      return res.status(409).json({
        message: "A service with that web address already exists.",
        errors: { name: "Please use a different name." },
      });
    }
    throw err;
  }
}

// PATCH /api/admin/services/:id
export async function updateService(req, res) {
  if (!objectIdText.test(req.params.id)) {
    return res.status(404).json({ message: "Service not found." });
  }

  const { errors, data } = validateServiceInput(req.body, { creating: false });
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Please check the details.", errors });
  }
  if (Object.keys(data).length === 0) {
    return res.status(400).json({ message: "Nothing to change." });
  }

  const updated = await Service.findByIdAndUpdate(
    req.params.id,
    { $set: data },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) return res.status(404).json({ message: "Service not found." });

  const bookingCount = await Appointment.countDocuments({ service: updated._id });
  res.json(toAdminService(updated, bookingCount));
}

// DELETE /api/admin/services/:id
// A service that has ever been booked is kept (hidden instead), so old
// bookings and their history are never broken.
export async function deleteService(req, res) {
  if (!objectIdText.test(req.params.id)) {
    return res.status(404).json({ message: "Service not found." });
  }

  if (await Appointment.exists({ service: req.params.id })) {
    return res.status(409).json({
      code: "HAS_BOOKINGS",
      message: "This service has bookings, so it can't be deleted. Hide it instead.",
    });
  }

  const deleted = await Service.findByIdAndDelete(req.params.id).lean();
  if (!deleted) return res.status(404).json({ message: "Service not found." });

  res.json({ deleted: true });
}

// POST /api/admin/services/reorder   { ids: ["...", "..."] }  (the new order)
export async function reorderServices(req, res) {
  const ids = req.body?.ids;
  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    ids.length > 100 ||
    ids.some((id) => typeof id !== "string" || !objectIdText.test(id)) ||
    new Set(ids).size !== ids.length
  ) {
    return res.status(400).json({ message: "Please send the full list of services in order." });
  }

  const total = await Service.countDocuments();
  if (total !== ids.length) {
    return res.status(409).json({ message: "The list is out of date. Please refresh and try again." });
  }

  await Service.bulkWrite(
    ids.map((id, index) => ({
      updateOne: { filter: { _id: id }, update: { $set: { sortOrder: index + 1 } } },
    }))
  );

  res.json({ reordered: true });
}
