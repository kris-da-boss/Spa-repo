import { signParams } from "../utils/cloudinarySignature.js";

// What each kind of upload is allowed to be
const KINDS = {
  image: {
    resourceType: "image",
    folder: "serenity-spa/images",
    formats: "jpg,jpeg,png,webp",
    maxBytes: 10 * 1024 * 1024, // 10 MB
  },
  video: {
    resourceType: "video",
    folder: "serenity-spa/videos",
    formats: "mp4,mov,webm",
    maxBytes: 100 * 1024 * 1024, // 100 MB
  },
};

// POST /api/admin/uploads/sign   { kind: "image" | "video" }
// Gives the website everything it needs to upload ONE file straight to
// Cloudinary. The file itself never passes through our server.
export async function createUploadSignature(req, res) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !secret) {
    return res.status(503).json({ message: "Uploads are not set up yet." });
  }

  const kind = typeof req.body?.kind === "string" ? req.body.kind : "";
  const settings = KINDS[kind];
  if (!settings) {
    return res.status(400).json({ message: "Please choose image or video." });
  }

  const timestamp = Math.floor(Date.now() / 1000);

  // These are the settings the signature covers. If anyone changes one of
  // them when uploading, Cloudinary rejects the upload.
  const signature = signParams(
    { allowed_formats: settings.formats, folder: settings.folder, timestamp },
    secret
  );

  res.json({
    cloudName,
    apiKey, // the API key is not secret; the API SECRET never leaves this server
    timestamp,
    signature,
    folder: settings.folder,
    allowedFormats: settings.formats,
    maxBytes: settings.maxBytes,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/${settings.resourceType}/upload`,
  });
}
