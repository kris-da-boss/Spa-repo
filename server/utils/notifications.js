import { sendEmail } from "./email.js";
import { renderEmail } from "./emailTemplates.js";
import { business } from "../config/business.js";

// Who gets the "new booking" alerts
const adminAddress = () => process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL || business.email;

// A failed email must NEVER break a booking. So every notification catches
// its own errors and only writes them to the log.
async function safely(label, reference, job) {
  try {
    await job();
  } catch (err) {
    console.error(`Email "${label}" for ${reference} failed: ${err.message}`);
  }
}

const toCustomer = (type, a, extra) => {
  const { subject, html, text } = renderEmail(type, a, extra);
  return sendEmail({ to: a.customer.email, toName: a.customer.name, subject, html, text, replyTo: business.email });
};

const toAdmin = (type, a) => {
  const { subject, html, text } = renderEmail(type, a);
  return sendEmail({ to: adminAddress(), subject, html, text });
};

// Log any failure from a group of emails sent together
function logFailures(results, reference) {
  for (const r of results) {
    if (r.status === "rejected") console.error(`Email for ${reference} failed: ${r.reason?.message}`);
  }
}

// A new booking: thank the customer, alert the owner
export const notifyBookingCreated = (a) =>
  safely("booking received", a.reference, async () => {
    logFailures(
      await Promise.allSettled([toCustomer("received", a), toAdmin("adminNewBooking", a)]),
      a.reference
    );
  });

// The owner confirmed it
export const notifyConfirmed = (a) =>
  safely("confirmed", a.reference, () => toCustomer("confirmed", a));

// Cancelled: tell the customer; if THEY cancelled, tell the owner too
export const notifyCancelled = (a, cancelledBy) =>
  safely("cancelled", a.reference, async () => {
    logFailures(
      await Promise.allSettled([
        toCustomer("cancelled", a, { cancelledBy }),
        ...(cancelledBy === "customer" ? [toAdmin("adminCancelled", a)] : []),
      ]),
      a.reference
    );
  });

// The owner moved it
export const notifyRescheduled = (a, previous) =>
  safely("rescheduled", a.reference, () => toCustomer("rescheduled", a, { previous }));

// Used by the reminder job: THROWS on failure so the job can try again later
export const sendReminderEmail = (a, kind, todayKey) =>
  toCustomer(kind === "h24" ? "reminder24" : "reminder3", a, { todayKey });
