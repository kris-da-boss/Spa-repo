import Media from "../models/Media.js";
import { validateMediaInput, missingPicture, KINDS } from "../utils/mediaValidation.js";

const objectIdText = /^[a-f0-9]{24}$/i;

function toAdminMedia(m) {
  return {
    id: String(m._id),
    kind: m.kind,
    title: m.title,
    tagline: m.tagline || "",
    description: m.description,
    benefits: m.benefits,
    image: m.image ?? null,
    video: m.video ?? null,
    poster: m.poster ?? null,
    active: m.active,
    sortOrder: m.sortOrder,
  };
}

// GET /api/admin/media  (everything, including hidden items)
export async function listMedia(req, res) {
  const items = await Media.find().sort({ kind: 1, sortOrder: 1 }).lean();
  res.json(items.map(toAdminMedia));
}

// GET /api/admin/media/:id
export async function getMedia(req, res) {
  if (!objectIdText.test(req.params.id)) return res.status(404).json({ message: "Not found." });
  const item = await Media.findById(req.params.id).lean();
  if (!item) return res.status(404).json({ message: "Not found." });
  res.json(toAdminMedia(item));
}

// POST /api/admin/media   { kind, ...fields }
export async function createMedia(req, res) {
  const kind = typeof req.body?.kind === "string" ? req.body.kind : "";
  if (!KINDS.includes(kind)) {
    return res.status(400).json({ message: "Please choose feature or gallery." });
  }

  const { errors, data } = validateMediaInput(req.body, { creating: true, kind });
  const missing = errors && Object.keys(errors).length === 0 ? missingPicture(kind, data) : null;
  const allErrors = { ...errors, ...(missing || {}) };
  if (Object.keys(allErrors).length > 0) {
    return res.status(400).json({ message: "Please check the details.", errors: allErrors });
  }

  const last = await Media.findOne({ kind }).sort({ sortOrder: -1 }).select("sortOrder").lean();
  const created = await Media.create({ ...data, kind, sortOrder: (last?.sortOrder ?? 0) + 1 });
  res.status(201).json(toAdminMedia(created.toObject()));
}

// PATCH /api/admin/media/:id
export async function updateMedia(req, res) {
  if (!objectIdText.test(req.params.id)) return res.status(404).json({ message: "Not found." });

  const existing = await Media.findById(req.params.id).lean();
  if (!existing) return res.status(404).json({ message: "Not found." });

  const { errors, data } = validateMediaInput(req.body, { creating: false, kind: existing.kind });
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Please check the details.", errors });
  }
  if (Object.keys(data).length === 0) return res.status(400).json({ message: "Nothing to change." });

  // After the change it must still have a picture or video to show
  const missing = missingPicture(existing.kind, { ...existing, ...data });
  if (missing) return res.status(400).json({ message: "Please check the details.", errors: missing });

  const updated = await Media.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true }).lean();
  res.json(toAdminMedia(updated));
}

// DELETE /api/admin/media/:id
export async function deleteMedia(req, res) {
  if (!objectIdText.test(req.params.id)) return res.status(404).json({ message: "Not found." });
  const deleted = await Media.findByIdAndDelete(req.params.id).lean();
  if (!deleted) return res.status(404).json({ message: "Not found." });
  res.json({ deleted: true });
}

// POST /api/admin/media/reorder   { kind, ids: [...] }  (the new order for that kind)
export async function reorderMedia(req, res) {
  const { kind, ids } = req.body || {};
  if (
    !KINDS.includes(kind) ||
    !Array.isArray(ids) ||
    ids.length === 0 ||
    ids.length > 100 ||
    ids.some((id) => typeof id !== "string" || !objectIdText.test(id)) ||
    new Set(ids).size !== ids.length
  ) {
    return res.status(400).json({ message: "Please send the full list in order." });
  }

  const total = await Media.countDocuments({ kind });
  if (total !== ids.length) {
    return res.status(409).json({ message: "The list is out of date. Please refresh and try again." });
  }

  await Media.bulkWrite(
    ids.map((id, index) => ({
      updateOne: { filter: { _id: id, kind }, update: { $set: { sortOrder: index + 1 } } },
    }))
  );
  res.json({ reordered: true });
}
