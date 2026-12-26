# Phase 10 deployment notes

## 1. Install the email SDK

From the `server` directory run `npm install`. This installs the Resend Node SDK and updates the lockfile.

## 2. Render API service environment

Keep the existing `RESEND_API_KEY` value. Add:

- `EMAIL_FROM` = `Serenity Spa <onboarding@resend.dev>`

The shared Resend test sender can only deliver to the email address associated with your Resend account. This is for development/testing. Before sending to actual spa customers, add and verify a domain in Resend, then change `EMAIL_FROM` to an address on that verified domain.

## 3. Deploy the API

Commit and push the updated files. Wait for the existing Render API service to deploy successfully.

## 4. Create a Render Cron Job

Create a new Cron Job in Render using the same GitHub repository and branch as the API. Set:

- Root Directory: `server`
- Build Command: `npm install`
- Command: `npm run emails:process`
- Schedule: `*/5 * * * *` (every five minutes; Render schedules use UTC)

Add these environment variables to the Cron Job too:

- `MONGODB_URI` (same value as the API service)
- `RESEND_API_KEY` (same sending-access key)
- `EMAIL_FROM` (same sender value)

The cron process connects to MongoDB, sends due notification jobs, records successes, retries temporary failures, and exits. Render Cron Jobs have a minimum monthly charge; check the current Render pricing before creating one.

## 5. Test sequence

1. Create a test booking using the exact email address associated with the Resend account.
2. In Render, manually trigger the Cron Job.
3. Confirm the booking-received email arrives and the cron logs show the job was sent.
4. Trigger the cron job a second time; the same booking-received email must not be sent again.
5. Confirm the booking in the admin dashboard, trigger the cron job, and verify the confirmation email.
6. For a test appointment more than 24 hours away, verify a reminder job is stored for 24 hours before its start. Do not wait 24 hours for this test; verify the job timing in MongoDB or use a temporary test appointment and then clean it up.
7. Cancel a confirmed appointment and verify its pending reminder is skipped when due. Reschedule a confirmed appointment and verify only the reminder for the latest reminder version can be sent.

Do not test by sending to a real customer's email while using the shared `onboarding@resend.dev` test sender.
