// The business details that appear in emails. (The website has its own copy
// in client/src/config/business.js. Keep the two in step when a real client
// arrives; later this can move into the database settings.)
export const business = {
  name: "Serenity Wellness and Relaxation",
  phone: "08134211169",
  email: "kriswilson00000@gmail.com",
  whatsappLink: "https://wa.me/2348134211169",
  address: "Wuse Sky Memorial, Abuja",
  hours: "Monday to Saturday, 9:00 AM to 7:00 PM",
};

// The website's address, taken from the first CLIENT_URL
export function siteUrl() {
  return (process.env.CLIENT_URL || "").split(",")[0].trim().replace(/\/$/, "");
}
