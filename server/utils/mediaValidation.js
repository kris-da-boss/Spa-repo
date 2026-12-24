import { isMediaRef } from "./serviceValidation.js";

// Checks homepage media sent by the admin. Each kind accepts only its own
// fields, and everything else is ignored.
const isText = (v) => typeof v === "string";

const FIELDS = {
  feature: ["title", "tagline", "description", "benefits", "video", "poster", "image", "active"],
  gallery: ["title", "description", "image", "active"],
};

export const KINDS = Object.keys(FIELDS);

// kind: "feature" or "gallery". creating: the main fields are required.
export function validateMediaInput(body, { creating, kind }) {
  const errors = {};
  const data = {};

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { errors: { body: "Please send the details." }, data: null };
  }
  const allowed = FIELDS[kind];
  const has = (key) => allowed.includes(key) && Object.prototype.hasOwnProperty.call(body, key);

  const text = (key, label, min, max, required) => {
    if (!has(key)) {
      if (creating && required) errors[key] = `${label} is required.`;
      return;
    }
    const v = isText(body[key]) ? body[key].trim() : "";
    if (v.length === 0 && !required) data[key] = "";
    else if (v.length < min || v.length > max) errors[key] = `${label} must be between ${min} and ${max} characters.`;
    else data[key] = v;
  };

  text("title", "Title", 2, 80, true);
  if (kind === "feature") {
    text("tagline", "Tagline", 2, 100, false);
    text("description", "Write-up", 10, 1000, true);
  } else {
    text("description", "Caption", 5, 200, true);
  }

  if (has("benefits")) {
    const list = body.benefits;
    if (!Array.isArray(list) || list.some((v) => !isText(v))) {
      errors.benefits = "Benefits must be a list of text lines.";
    } else {
      const items = list.map((v) => v.trim()).filter(Boolean);
      if (items.length > 6) errors.benefits = "Please use at most 6 benefits.";
      else if (items.some((v) => v.length > 120)) errors.benefits = "Each benefit must be under 120 characters.";
      else data.benefits = items;
    }
  }

  for (const key of ["image", "video", "poster"]) {
    if (!has(key)) continue;
    const v = body[key];
    if (v === null || v === "") data[key] = null;
    else if (isText(v) && isMediaRef(v.trim())) data[key] = v.trim();
    else errors[key] = "That address is not allowed. Upload a file, or use a file on the site (like /media/x.mp4).";
  }

  if (has("active")) {
    if (typeof body.active !== "boolean") errors.active = "This must be on or off.";
    else data.active = body.active;
  }

  if (Object.keys(errors).length > 0) return { errors, data: null };
  return { errors: {}, data };
}

// After merging with what is already saved: does it have something to show?
export function missingPicture(kind, merged) {
  if (kind === "gallery") return merged.image ? null : { image: "Please add a photo." };
  return merged.video || merged.image ? null : { video: "Please add a video clip or a photo." };
}
