import BusinessSettings from "../models/BusinessSettings.js";

// The spa's booking rules (there is exactly one settings document).
export async function getSettings() {
  const settings = await BusinessSettings.findOne({ key: "main" }).lean();
  if (!settings) throw new Error("Business settings are missing");
  return settings;
}
