import { business } from "../config/business.js";

// Sending email through Brevo's web API. We use the web API (not SMTP)
// because Render's free servers do not allow outgoing SMTP connections.
//
// To change provider later (Resend, SendGrid...), only this file changes.

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

export function emailEnabled() {
  return Boolean(process.env.BREVO_API_KEY && process.env.EMAIL_FROM_ADDRESS);
}

// Returns { sent: true }, or { skipped: true } when email is not set up.
// Throws if the provider refuses, so callers can decide what to do.
export async function sendEmail({ to, toName, subject, html, text, replyTo }) {
  if (!emailEnabled()) {
    console.log(`[email not set up] would have sent: "${subject}"`);
    return { skipped: true };
  }

  const response = await fetch(BREVO_URL, {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: process.env.EMAIL_FROM_NAME || business.name,
        email: process.env.EMAIL_FROM_ADDRESS,
      },
      to: [toName ? { email: to, name: toName } : { email: to }],
      subject,
      htmlContent: html,
      textContent: text,
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
    }),
    signal: AbortSignal.timeout(15000), // never wait more than 15 seconds
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Email provider answered ${response.status}: ${detail.slice(0, 200)}`);
  }
  return { sent: true };
}
