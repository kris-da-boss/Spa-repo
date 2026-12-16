// One place for the business details. When a real client arrives,
// change the values here and the whole site updates.
export const business = {
  name: "Serenity Wellness and Relaxation",
  tagline: "Relax • Rejuvenate • Renew",
  phone: "08134211169",
  phoneLink: "tel:08134211169",
  whatsappLink: "https://wa.me/2348134211169",
  email: "kriswilson00000@gmail.com",
  address: "Wuse Sky Memorial, Abuja",
  hours: "Monday to Saturday, 9:00 AM to 7:00 PM",

  // Shown on the booking review and confirmation pages
  cancellationNote:
    "Need to cancel or reschedule? Please let us know at least 24 hours before your appointment.",

  // Day-by-day opening hours. `day` matches JavaScript's day numbers:
  // 0 = Sunday, 1 = Monday ... 6 = Saturday.
  openingHours: [
    { day: 1, name: "Monday", time: "9:00 AM to 7:00 PM" },
    { day: 2, name: "Tuesday", time: "9:00 AM to 7:00 PM" },
    { day: 3, name: "Wednesday", time: "9:00 AM to 7:00 PM" },
    { day: 4, name: "Thursday", time: "9:00 AM to 7:00 PM" },
    { day: 5, name: "Friday", time: "9:00 AM to 7:00 PM" },
    { day: 6, name: "Saturday", time: "9:00 AM to 7:00 PM" },
    { day: 0, name: "Sunday", time: "Closed" },
  ],

  // Google Maps links are built from the address, so no API key is needed.
  mapEmbed:
    "https://www.google.com/maps?q=Wuse+Sky+Memorial,+Abuja,+Nigeria&output=embed",
  mapDirections:
    "https://www.google.com/maps/search/?api=1&query=Wuse+Sky+Memorial,+Abuja,+Nigeria",

  socials: [
    { name: "Instagram", url: "https://www.instagram.com/christech23" },
    { name: "TikTok", url: "https://www.tiktok.com/@kingkris17" },
    {
      name: "Facebook",
      url: "https://www.facebook.com/profile.php?id=100090534451635",
    },
  ],
};
