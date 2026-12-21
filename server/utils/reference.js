import { randomInt } from "node:crypto";

// A short code the customer can quote, like "SPA-K7M2QX".
// No 0, O, 1, I or L, so it is easy to read out loud over the phone.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function makeReference() {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += ALPHABET[randomInt(ALPHABET.length)]; // cryptographically random
  }
  return `SPA-${code}`;
}
