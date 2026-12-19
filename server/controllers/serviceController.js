import Service from "../models/Service.js";

// Only these fields go out to the public. Internal bookkeeping stays private.
const publicFields = "-__v -active -createdAt -updatedAt";

// GET /api/services            -> every active service, in display order
// GET /api/services?featured=true -> only the homepage favourites
export async function listServices(req, res) {
  const filter = { active: true };

  // Only the exact text "true" switches this on. Anything else is ignored.
  if (req.query.featured === "true") filter.featured = true;

  const services = await Service.find(filter)
    .select(publicFields)
    .sort({ sortOrder: 1 })
    .lean(); // plain objects: faster, since we only need to read them

  // Browsers and Vercel may reuse this answer for a minute
  res.set("Cache-Control", "public, max-age=60");
  res.json(services);
}

// GET /api/services/:slug  -> one service, or 404
export async function getService(req, res) {
  const { slug } = req.params;

  // Slugs only ever contain lowercase letters, numbers and dashes
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return res.status(404).json({ message: "Service not found" });
  }

  const service = await Service.findOne({ slug, active: true })
    .select(publicFields)
    .lean();

  if (!service) {
    return res.status(404).json({ message: "Service not found" });
  }

  res.set("Cache-Control", "public, max-age=60");
  res.json(service);
}
