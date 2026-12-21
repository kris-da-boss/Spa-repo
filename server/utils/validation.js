import { isValidDateKey } from "./time.js";

// Checks what the website sent us when someone books.
//
// NEVER TRUST THE BROWSER: anyone can send this request without using our
// website at all, with any values they like. So we check every field again
// here, and we build a fresh object from only the fields we expect. That means
// extra fields (like "status": "confirmed") are simply thrown away.
//
// Returns { errors, data }. If `errors` is empty, `data` is safe to use.

const timeText = /^([01]\d|2[0-3]):[0-5]\d$/;
const emailText = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const isText = (value) => typeof value === "string";

export function validateBookingRequest(body) {
  const errors = {};

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { errors: { body: "Please send the booking details." }, data: null };
  }

  // --- the treatment, date and time ---
  const serviceSlug = isText(body.serviceSlug) ? body.serviceSlug.trim() : "";
  if (!/^[a-z0-9-]{1,60}$/.test(serviceSlug)) {
    errors.serviceSlug = "Please choose a treatment.";
  }

  const date = isText(body.date) ? body.date.trim() : "";
  if (!isValidDateKey(date)) {
    errors.date = "Please choose a valid date.";
  }

  const time = isText(body.time) ? body.time.trim() : "";
  if (!timeText.test(time)) {
    errors.time = "Please choose a valid time.";
  }

  // --- the customer ---
  const customer = body.customer;
  const customerOk =
    customer !== null && typeof customer === "object" && !Array.isArray(customer);

  const name = customerOk && isText(customer.name) ? customer.name.trim() : "";
  if (name.length < 2 || name.length > 80 || !/[A-Za-z]/.test(name)) {
    errors.name = "Please enter your full name.";
  }

  const email =
    customerOk && isText(customer.email) ? customer.email.trim().toLowerCase() : "";
  if (email.length > 120 || !emailText.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  // Remove spaces, dashes and brackets, then check what is left
  const phone =
    customerOk && isText(customer.phone)
      ? customer.phone.replace(/[\s\-()]/g, "")
      : "";
  if (!/^\+?\d{9,15}$/.test(phone)) {
    errors.phone = "Please enter a valid phone number.";
  }

  let notes = "";
  if (customerOk && customer.notes !== undefined && customer.notes !== null) {
    if (!isText(customer.notes) || customer.notes.trim().length > 300) {
      errors.notes = "Please keep notes under 300 characters.";
    } else {
      notes = customer.notes.trim();
    }
  }

  if (Object.keys(errors).length > 0) return { errors, data: null };

  return {
    errors: {},
    data: { serviceSlug, date, time, customer: { name, email, phone, notes } },
  };
}

// Checks the "find my booking" request: a reference and an email address.
export function validateLookupRequest(body) {
  const errors = {};

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { errors: { body: "Please send your reference and email." }, data: null };
  }

  const reference = isText(body.reference) ? body.reference.trim().toUpperCase() : "";
  if (!/^SPA-[A-HJ-KM-NP-Z2-9]{6}$/.test(reference)) {
    errors.reference = "Please enter your booking reference, like SPA-K7M2QX.";
  }

  const email = isText(body.email) ? body.email.trim().toLowerCase() : "";
  if (email.length > 120 || !emailText.test(email)) {
    errors.email = "Please enter the email address you booked with.";
  }

  if (Object.keys(errors).length > 0) return { errors, data: null };
  return { errors: {}, data: { reference, email } };
}
