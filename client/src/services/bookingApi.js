// All talking to the "server" for bookings goes through this file.
//
// RIGHT NOW it is a pretend server: it waits a moment and invents a reference.
// In Phase 7 we replace the inside of createBooking with a real request to the
// Express backend, and nothing else in the website needs to change.

import { findService } from "../data/services.js";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// A short code the customer can quote, like "SPA-K7M2QX".
// (No 0, O, 1, I or L, so it is easy to read out loud.)
function makeReference() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return "SPA-" + Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

// payload: { serviceSlug, date, time, customer: { name, email, phone, notes } }
export async function createBooking(payload) {
  await sleep(1200); // pretend network delay

  const service = findService(payload.serviceSlug);

  return {
    reference: makeReference(),
    status: "pending",
    createdAt: new Date().toISOString(),
    ...payload,
    service: {
      name: service.name,
      duration: service.duration,
      price: service.price,
    },
  };
}
