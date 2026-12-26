import { Resend } from "resend";
import { minutesToTime } from "./time.js";

let resendClient;

function getResend() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is missing from the server environment.");
  }
  if (!resendClient) resendClient = new Resend(process.env.RESEND_API_KEY);
  return resendClient;
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function appointmentDetails(appointment) {
  return {
    name: appointment.customer.name,
    service: appointment.serviceSnapshot.name,
    date: appointment.date,
    time: minutesToTime(appointment.startMinutes),
    reference: appointment.reference,
  };
}

function emailContent(appointment, job) {
  const details = appointmentDetails(appointment);
  const safe = Object.fromEntries(Object.entries(details).map(([key, value]) => [key, escapeHtml(value)]));
  const rows = `
    <p><strong>Service:</strong> ${safe.service}</p>
    <p><strong>Date:</strong> ${safe.date}</p>
    <p><strong>Time:</strong> ${safe.time} (West Africa Time)</p>
    <p><strong>Booking reference:</strong> ${safe.reference}</p>`;

  const messages = {
    booking_received: {
      subject: `We received your Serenity Spa booking — ${details.reference}`,
      heading: "Your booking request has been received",
      intro: `Hello ${safe.name}, thank you for choosing Serenity Spa. Your request is pending confirmation from our team. We will email you when it is confirmed.`,
      closing: "Please keep your booking reference for your records.",
    },
    confirmed: {
      subject: `Your Serenity Spa appointment is confirmed — ${details.reference}`,
      heading: "Your appointment is confirmed",
      intro: `Hello ${safe.name}, good news! Your Serenity Spa appointment has been confirmed. We look forward to welcoming you.`,
      closing: "Please contact the spa if you need to make a change.",
    },
    cancelled: {
      subject: `Your Serenity Spa appointment was cancelled — ${details.reference}`,
      heading: "Your appointment has been cancelled",
      intro: `Hello ${safe.name}, this is to let you know that your Serenity Spa appointment has been cancelled.`,
      closing: "If you have questions or would like to book another time, please contact the spa.",
    },
    rescheduled: {
      subject: `Your Serenity Spa appointment has been rescheduled — ${details.reference}`,
      heading: "Your appointment details have changed",
      intro: `Hello ${safe.name}, your Serenity Spa appointment has been moved. Please review the updated details below.`,
      closing: "Please use these updated details and contact the spa if anything looks incorrect.",
    },
    reminder: {
      subject: `Reminder: Your Serenity Spa appointment is tomorrow — ${details.reference}`,
      heading: "Your appointment is tomorrow",
      intro: `Hello ${safe.name}, this is a friendly reminder about your upcoming Serenity Spa appointment, scheduled for approximately 24 hours from now.`,
      closing: "We look forward to seeing you. Please contact the spa if you need assistance.",
    },
  };

  const content = messages[job.type];
  if (!content) throw new Error(`Unknown email job type: ${job.type}`);

  return {
    subject: content.subject,
    html: `<!doctype html><html><body style="margin:0;background:#f7f4f1;font-family:Arial,sans-serif;color:#302923"><div style="max-width:600px;margin:32px auto;padding:32px;background:#fff;border-radius:12px"><p style="letter-spacing:2px;color:#94745b;font-size:12px">SERENITY SPA</p><h1 style="font-size:24px">${content.heading}</h1><p>${content.intro}</p><div style="padding:16px;background:#f8f5f1;border-radius:8px">${rows}</div><p>${content.closing}</p><p style="margin-top:32px;color:#766d65">Warm regards,<br/>Serenity Spa</p></div></body></html>`,
    text: `${content.heading}\n\n${content.intro.replace(/<[^>]*>/g, "")}\n\nService: ${details.service}\nDate: ${details.date}\nTime: ${details.time} (West Africa Time)\nBooking reference: ${details.reference}\n\n${content.closing}\n\nSerenity Spa`,
  };
}

export async function sendAppointmentEmail(appointment, job) {
  const from = process.env.EMAIL_FROM || "Serenity Spa <onboarding@resend.dev>";
  const content = emailContent(appointment, job);
  const { data, error } = await getResend().emails.send(
    {
      from,
      to: [appointment.customer.email],
      subject: content.subject,
      html: content.html,
      text: content.text,
    },
    { idempotencyKey: job.key }
  );

  if (error) throw new Error(error.message || "Resend could not send the email.");
  return data;
}
