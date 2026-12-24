// Checks what the admin sends when adding or editing a treatment.
// As always: we only ever read the fields we expect (so nothing extra can be
// slipped into the database), and we check every one of them.

// A picture or video can be:
//   - a file inside our website, like /images/services/pedicure.jpg
//   - or a Cloudinary address (where uploaded files will live)
const sitePath = /^\/[A-Za-z0-9/_\-.]{1,200}$/;
const cloudinaryUrl = /^https:\/\/res\.cloudinary\.com\/[A-Za-z0-9_-]+\/(image|video)\/upload\/[^\s"'<>]{1,300}$/;
export const isMediaRef = (value) => sitePath.test(value) || cloudinaryUrl.test(value);

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// "Hot Stone Massage!" -> "hot-stone-massage"
export function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // drop accents
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

const isText = (v) => typeof v === "string";

// A list of short lines (benefits, "what to expect")
function checkList(value, label, errors, key, maxItems = 8, maxLength = 200) {
  if (!Array.isArray(value) || value.some((v) => !isText(v))) {
    errors[key] = `${label} must be a list of text lines.`;
    return null;
  }
  const items = value.map((v) => v.trim()).filter(Boolean);
  if (items.length > maxItems) {
    errors[key] = `Please use at most ${maxItems} lines for ${label.toLowerCase()}.`;
    return null;
  }
  if (items.some((v) => v.length > maxLength)) {
    errors[key] = `Each line of ${label.toLowerCase()} must be under ${maxLength} characters.`;
    return null;
  }
  return items;
}

// creating = true  -> the main fields are required
// creating = false -> only the fields that were sent are checked (partial update)
export function validateServiceInput(body, { creating }) {
  const errors = {};
  const data = {};

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { errors: { body: "Please send the service details." }, data: null };
  }
  const has = (key) => Object.prototype.hasOwnProperty.call(body, key);

  // ---- required text ----
  const textRules = [
    ["name", "Name", 2, 80],
    ["summary", "Short summary", 5, 200],
    ["description", "Description", 10, 2000],
  ];
  for (const [key, label, min, max] of textRules) {
    if (!has(key)) {
      if (creating) errors[key] = `${label} is required.`;
      continue;
    }
    const value = isText(body[key]) ? body[key].trim() : "";
    if (value.length < min || value.length > max) {
      errors[key] = `${label} must be between ${min} and ${max} characters.`;
    } else {
      data[key] = value;
    }
  }

  // ---- numbers ----
  if (has("duration") || creating) {
    const d = body.duration;
    if (!Number.isInteger(d) || d < 5 || d > 480 || d % 5 !== 0) {
      errors.duration = "Duration must be a whole number of minutes (a multiple of 5, from 5 to 480).";
    } else data.duration = d;
  }
  if (has("price") || creating) {
    const p = body.price;
    if (!Number.isInteger(p) || p < 0 || p > 10000000) {
      errors.price = "Price must be a whole number of Naira, 0 or more.";
    } else data.price = p;
  }

  // ---- lists ----
  if (has("benefits")) {
    const list = checkList(body.benefits, "Benefits", errors, "benefits");
    if (list) data.benefits = list;
  }
  if (has("expect")) {
    const list = checkList(body.expect, "What to expect", errors, "expect");
    if (list) data.expect = list;
  }

  // ---- pictures and video ----
  for (const key of ["image", "video", "poster"]) {
    if (!has(key)) continue;
    const value = body[key];
    if (value === null || value === "") {
      data[key] = null;
    } else if (isText(value) && isMediaRef(value.trim())) {
      data[key] = value.trim();
    } else {
      errors[key] = "That address is not allowed. Use a file on the site (like /images/x.jpg) or an uploaded file.";
    }
  }

  // ---- switches ----
  for (const key of ["featured", "active"]) {
    if (!has(key)) continue;
    if (typeof body[key] !== "boolean") errors[key] = "This must be on or off.";
    else data[key] = body[key];
  }

  // ---- slug (only chosen when creating; it never changes afterwards) ----
  if (creating) {
    const wanted = has("slug") && isText(body.slug) && body.slug.trim() ? body.slug.trim() : null;
    const slug = wanted ?? (data.name ? slugify(data.name) : "");
    if (!slug || !slugPattern.test(slug) || slug.length > 60) {
      errors.slug = "The web address could not be made from that name. Try a different name.";
    } else data.slug = slug;
  }

  if (Object.keys(errors).length > 0) return { errors, data: null };
  return { errors: {}, data };
}
