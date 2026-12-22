// Returns a sentence explaining what is wrong with a password, or null if it is fine.
export function checkPasswordProblem(password, email = "") {
  if (typeof password !== "string" || password.length < 12) {
    return "The password must be at least 12 characters long.";
  }
  // bcrypt only reads the first 72 bytes, so longer passwords add nothing
  if (Buffer.byteLength(password, "utf8") > 72) {
    return "The password must be 72 bytes or fewer.";
  }
  // Only for names long enough to be a meaningful clue (not a one-letter name)
  const emailName = email.split("@")[0].toLowerCase();
  if (emailName.length >= 4 && password.toLowerCase().includes(emailName)) {
    return "The password must not contain your email name.";
  }
  if (/^(.)\1+$/.test(password)) {
    return "The password must not be one repeated character.";
  }
  return null;
}
