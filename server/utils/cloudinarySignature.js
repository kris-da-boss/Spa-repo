import { createHash } from "node:crypto";

// Cloudinary only accepts an upload if it carries a "signature": a fingerprint
// made from the upload's settings plus our secret key. Only this server knows
// the secret, so only a signed-in admin (who asks us for a signature) can upload.
//
// How it is made (Cloudinary's rule):
//   1. sort the settings by name:    allowed_formats, folder, timestamp
//   2. write them as  name=value  joined by &
//   3. add the secret on the end, and take the SHA-1 fingerprint of the lot
export function signParams(params, secret) {
  const text = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return createHash("sha1").update(text + secret).digest("hex");
}
