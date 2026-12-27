import { business, siteUrl } from "../config/business.js";
import { formatDateLong, formatTime12, formatNaira } from "./format.js";

// ---------------------------------------------------------------------------
// SAFETY: a customer's name and notes end up inside an email. If someone types
// <script> or a fake link as their name, it must show as plain text, never as
// real HTML. So EVERYTHING that came from a person goes through escapeHtml.
export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Subjects must be one plain line
const oneLine = (text) => String(text).replace(/[\r\n]+/g, " ").trim();

const COLORS = { cream: "#faf6ef", beige: "#ede3d3", sage: "#5f7254", brown: "#6b4f3a", gold: "#b89b5e", white: "#fffdf9" };

// The shared frame every email sits in. Email programs ignore most modern CSS,
// so the styling is written directly on each element.
function layout({ preheader, heading, paragraphs = [], details = [], button, closing }) {
  const rows = details
    .map(
      ([label, value]) => `
      <tr>
        <td style="padding:8px 0;color:${COLORS.brown};font-size:14px;width:120px;vertical-align:top;">${escapeHtml(label)}</td>
        <td style="padding:8px 0;color:${COLORS.brown};font-size:16px;font-weight:bold;">${escapeHtml(value)}</td>
      </tr>`
    )
    .join("");

  const buttonHtml = button
    ? `<p style="margin:28px 0 8px;"><a href="${escapeHtml(button.url)}" style="background:${COLORS.sage};color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:999px;font-weight:bold;display:inline-block;">${escapeHtml(button.label)}</a></p>`
    : "";

  const html = `<!doctype html>
<html><body style="margin:0;padding:0;background:${COLORS.cream};">
<span style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.cream};padding:24px 12px;">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${COLORS.white};border:1px solid ${COLORS.beige};border-radius:16px;overflow:hidden;font-family:Georgia,'Times New Roman',serif;">
    <tr><td style="background:${COLORS.sage};color:#ffffff;padding:20px 28px;font-size:20px;">${escapeHtml(business.name)}</td></tr>
    <tr><td style="padding:28px;font-family:Arial,Helvetica,sans-serif;color:${COLORS.brown};line-height:1.6;">
      <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:26px;color:${COLORS.brown};">${escapeHtml(heading)}</h1>
      ${paragraphs.map((p) => `<p style="margin:0 0 14px;font-size:16px;">${escapeHtml(p)}</p>`).join("")}
      ${rows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;border-top:1px solid ${COLORS.beige};border-bottom:1px solid ${COLORS.beige};">${rows}</table>` : ""}
      ${buttonHtml}
      ${closing ? `<p style="margin:16px 0 0;font-size:14px;">${escapeHtml(closing)}</p>` : ""}
    </td></tr>
    <tr><td style="background:${COLORS.beige};padding:18px 28px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:${COLORS.brown};">
      ${escapeHtml(business.name)}<br>${escapeHtml(business.address)}<br>
      Phone: ${escapeHtml(business.phone)} &middot; ${escapeHtml(business.hours)}
    </td></tr>
  </table>
</td></tr>
</table></body></html>`;

  const text = [
    heading,
    "",
    ...paragraphs,
    ...(details.length ? ["", ...details.map(([l, v]) => `${l}: ${v}`)] : []),
    ...(button ? ["", `${button.label}: ${button.url}`] : []),
    ...(closing ? ["", closing] : []),
    "",
    "--",
    business.name,
    business.address,
    `Phone: ${business.phone}`,
  ].join("\n");

  return { html, text };
}

const firstName = (name) => String(name).trim().split(/\s+/)[0];

function appointmentDetails(a, { withPrice = true } = {}) {
  return [
    ["Treatment", a.serviceSnapshot.name],
    ["Date", formatDateLong(a.date)],
    ["Time", `${formatTime12(a.startMinutes)} to ${formatTime12(a.endMinutes)}`],
    ...(withPrice ? [["Price", `${formatNaira(a.serviceSnapshot.price)} (pay at the spa)`]] : []),
    ["Reference", a.reference],
  ];
}

const manageButton = () => ({ label: "Manage your booking", url: `${siteUrl()}/manage-booking` });

// "today", "tomorrow" or the full date, as seen from the spa's today
function whenWords(dateKey, todayKey) {
  if (todayKey && dateKey === todayKey) return "today";
  if (todayKey) {
    const [y, m, d] = todayKey.split("-").map(Number);
    const tomorrow = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
    if (dateKey === tomorrow) return "tomorrow";
  }
  return `on ${formatDateLong(dateKey)}`;
}

// Builds { subject, html, text } for one kind of email.
//   type:  which email
//   a:     the appointment (plain object)
//   extra: { todayKey, previous: { date, startMinutes }, cancelledBy }
export function renderEmail(type, a, extra = {}) {
  const name = firstName(a.customer.name);
  const ref = a.reference;
  let content;
  let subject;

  switch (type) {
    case "received":
      subject = `We've received your booking (${ref})`;
      content = layout({
        preheader: "Your booking request is in. We'll confirm it shortly.",
        heading: `Thank you, ${name}!`,
        paragraphs: [
          "We've received your booking request. We'll review it and send you a confirmation soon.",
          "Please keep your reference handy. You'll need it to manage your booking.",
        ],
        details: appointmentDetails(a),
        button: manageButton(),
        closing: "Need to cancel or change something? Please let us know at least 24 hours before your appointment.",
      });
      break;

    case "confirmed":
      subject = `Your appointment is confirmed (${ref})`;
      content = layout({
        preheader: "We look forward to seeing you.",
        heading: "Your appointment is confirmed",
        paragraphs: [`Hello ${name}, good news: your booking is confirmed. We look forward to welcoming you.`],
        details: appointmentDetails(a),
        button: manageButton(),
      });
      break;

    case "cancelled":
      subject = `Your appointment was cancelled (${ref})`;
      content = layout({
        preheader: "Your appointment has been cancelled.",
        heading: "Your appointment was cancelled",
        paragraphs:
          extra.cancelledBy === "customer"
            ? [`Hello ${name}, as you asked, we've cancelled the appointment below. We hope to see you another time.`]
            : [`Hello ${name}, we're sorry, but we've had to cancel the appointment below. Please get in touch, or book a new time online.`],
        details: appointmentDetails(a, { withPrice: false }),
        button: { label: "Book a new time", url: `${siteUrl()}/booking` },
      });
      break;

    case "rescheduled":
      subject = `Your appointment has been moved (${ref})`;
      content = layout({
        preheader: "Your appointment has a new time.",
        heading: "Your appointment has a new time",
        paragraphs: [
          `Hello ${name}, we've moved your appointment. Your new date and time are below.`,
          ...(extra.previous
            ? [`It was previously on ${formatDateLong(extra.previous.date)} at ${formatTime12(extra.previous.startMinutes)}.`]
            : []),
          "If this doesn't suit you, please contact us and we'll find a time that does.",
        ],
        details: appointmentDetails(a, { withPrice: false }),
        button: manageButton(),
      });
      break;

    case "reminder24": {
      const when = whenWords(a.date, extra.todayKey);
      subject = `Reminder: your appointment ${when} at ${formatTime12(a.startMinutes)}`;
      content = layout({
        preheader: `Your ${a.serviceSnapshot.name} is coming up.`,
        heading: "A friendly reminder",
        paragraphs: [
          `Hello ${name}, this is a reminder of your appointment ${when}.`,
          "Please arrive a few minutes early so you can settle in.",
        ],
        details: appointmentDetails(a, { withPrice: false }),
        button: manageButton(),
        closing: "Can't make it? Please let us know as soon as you can.",
      });
      break;
    }

    case "reminder3":
      subject = `See you soon: today at ${formatTime12(a.startMinutes)}`;
      content = layout({
        preheader: "Your appointment is a few hours away.",
        heading: "See you soon",
        paragraphs: [`Hello ${name}, your appointment is just a few hours away. We're looking forward to seeing you.`],
        details: appointmentDetails(a, { withPrice: false }),
      });
      break;

    case "adminNewBooking":
      subject = `New booking: ${a.customer.name}, ${a.serviceSnapshot.name}, ${formatTime12(a.startMinutes)}`;
      content = layout({
        preheader: `${a.customer.name} booked ${a.serviceSnapshot.name}.`,
        heading: "New booking received",
        paragraphs: ["A customer has just booked online. It is waiting for you to confirm."],
        details: [
          ...appointmentDetails(a),
          ["Customer", a.customer.name],
          ["Phone", a.customer.phone],
          ["Email", a.customer.email],
          ...(a.customer.notes ? [["Notes", a.customer.notes]] : []),
        ],
        button: { label: "Open in admin", url: `${siteUrl()}/admin/appointments?q=${encodeURIComponent(ref)}` },
      });
      break;

    case "adminCancelled":
      subject = `Cancelled by customer: ${a.customer.name}, ${formatDateLong(a.date)}`;
      content = layout({
        preheader: `${a.customer.name} cancelled their booking.`,
        heading: "A customer cancelled",
        paragraphs: ["This time is free again."],
        details: [
          ...appointmentDetails(a, { withPrice: false }),
          ["Customer", a.customer.name],
          ["Phone", a.customer.phone],
        ],
        button: { label: "Open in admin", url: `${siteUrl()}/admin/appointments?q=${encodeURIComponent(ref)}` },
      });
      break;

    default:
      throw new Error(`Unknown email type: ${type}`);
  }

  return { subject: oneLine(subject), ...content };
}

// A simple email for checking that email is set up correctly
export function renderTestEmail() {
  const content = layout({
    preheader: "Your email is working.",
    heading: "Email is working",
    paragraphs: [
      "This is a test message from your booking system. If you can read this, confirmations and reminders will reach your customers.",
    ],
  });
  return { subject: "Test email from your booking system", ...content };
}
