import Media from "../models/Media.js";

// GET /api/media  ->  what the homepage's "spa experience" section shows
export async function getPublicMedia(req, res) {
  const items = await Media.find({ active: true }).sort({ sortOrder: 1 }).lean();

  const features = items
    .filter((m) => m.kind === "feature")
    .map((m) => ({
      id: String(m._id),
      title: m.title,
      tagline: m.tagline || "",
      description: m.description,
      benefits: m.benefits,
      video: m.video ?? null,
      poster: m.poster ?? null,
      image: m.image ?? null,
    }));

  const gallery = items
    .filter((m) => m.kind === "gallery")
    .map((m) => ({
      id: String(m._id),
      title: m.title,
      caption: m.description,
      image: m.image ?? null,
    }));

  res.set("Cache-Control", "public, max-age=60");
  res.json({ features, gallery });
}
