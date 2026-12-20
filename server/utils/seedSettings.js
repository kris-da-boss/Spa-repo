import BusinessSettings from "../models/BusinessSettings.js";

// Starting rules, used only if the settings document does not exist yet.
// After that the owner edits them, and this never overwrites those changes.
const defaults = {
  key: "main",
  timezone: "Africa/Lagos",
  utcOffset: "+01:00",
  weeklyHours: [
    { day: 0, open: false, opens: "09:00", closes: "19:00" }, // Sunday: closed
    { day: 1, open: true, opens: "09:00", closes: "19:00" },
    { day: 2, open: true, opens: "09:00", closes: "19:00" },
    { day: 3, open: true, opens: "09:00", closes: "19:00" },
    { day: 4, open: true, opens: "09:00", closes: "19:00" },
    { day: 5, open: true, opens: "09:00", closes: "19:00" },
    { day: 6, open: true, opens: "09:00", closes: "19:00" },
  ],
  slotIntervalMinutes: 30,
  bufferMinutes: 15,
  minNoticeMinutes: 60,
  bookingWindowDays: 60,
  blockedDates: ["2026-12-25", "2026-12-26", "2027-01-01"],
};

export async function seedSettingsIfMissing() {
  const existing = await BusinessSettings.findOne({ key: "main" });
  if (existing) {
    console.log("Business settings found, skipping seed");
    return;
  }
  await BusinessSettings.create(defaults);
  console.log("Business settings created");
}
