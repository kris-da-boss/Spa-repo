<<<<<<< HEAD
# Serenity Wellness and Relaxation

A spa and wellness website with online appointment booking and an admin dashboard.

## Structure
- `client/` React + Tailwind frontend (deployed on Vercel)
- `server/` Node + Express + MongoDB backend (deployed on Render)
- `docs/` project notes

## Status
Phase 1: planning and folder structure.
=======
# Spa-repo
>>>>>>> 96d04220c8f1a9354e43351c1f2179ee9525d856


## Phase 10: email notifications and reminders

The backend stores notification jobs inside each appointment. The Render Cron Job runs `npm run emails:process` every five minutes. Configure the cron service with the same `MONGODB_URI`, `RESEND_API_KEY`, and `EMAIL_FROM` environment variables as the API service.

For Resend testing, `EMAIL_FROM=Serenity Spa <onboarding@resend.dev>` can be used, but Resend's shared test sender is limited to the account owner's verified email address. To send to real customers, add and verify a domain in Resend, then set `EMAIL_FROM` to an address on that domain.
