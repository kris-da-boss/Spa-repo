import "dotenv/config"; // loads values from a local .env file (if there is one)
import express from "express";
import cors from "cors";
import { securityHeaders } from "./middleware/securityHeaders.js";
import { rateLimit } from "./middleware/rateLimit.js";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { seedServicesIfEmpty } from "./utils/seedServices.js";
import { seedSettingsIfMissing } from "./utils/seedSettings.js";
import Appointment from "./models/Appointment.js";
import servicesRouter from "./routes/services.js";
import availabilityRouter from "./routes/availability.js";
import settingsRouter from "./routes/settings.js";
import appointmentsRouter from "./routes/appointments.js";
import adminRouter from "./routes/admin.js";
import mediaRouter from "./routes/media.js";
import cronRouter from "./routes/cron.js";
import { startReminderScheduler } from "./jobs/reminderScheduler.js";
import { seedMediaIfEmpty } from "./utils/seedMedia.js";
import { seedAdminIfMissing } from "./utils/seedAdmin.js";

const app = express();
app.disable("x-powered-by"); // do not advertise that this is Express
// Render sits in front of our server, so trust its header to learn the visitor's real IP
app.set("trust proxy", 1);
const PORT = process.env.PORT || 5000;

// ---- Safety headers on every answer ---------------------------------------------
app.use(securityHeaders);

// ---- CORS: which websites may call this API from a browser --------------------
// CLIENT_URL can hold one address or several separated by commas, e.g.
//   https://serenity-spa.vercel.app,https://www.myspa.com
const allowedOrigins = [
  ...(process.env.CLIENT_URL || "").split(",").map((url) => url.trim()),
  "http://localhost:5173", // the React dev server
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Requests with no origin (like opening the address directly) are fine
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error("Not allowed by CORS"));
    },
  })
);

// ---- Read JSON sent in request bodies (with a small size limit) ------------------
app.use(express.json({ limit: "10kb" }));

// ---- Routes ------------------------------------------------------------------------
app.get("/", (req, res) => {
  res.json({ name: "Serenity Spa API", status: "ok" });
});

// "Are you alive, and can you reach the database?"
app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1; // 1 means connected
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "degraded",
    database: connected ? "connected" : "not connected",
    time: new Date().toISOString(),
  });
});

// Called by an outside timer to send due reminders (needs a secret)
app.use("/api/cron", cronRouter);

// ---- A general "slow down" for everything below (health and the timer are above) ----
// 600 requests per visitor every 15 minutes: generous for real people (many phone
// users can share one address on mobile networks), but it stops floods.
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 600,
    message: "Too many requests. Please wait a few minutes and try again.",
  })
);

// The services API: /api/services and /api/services/:slug
app.use("/api/services", servicesRouter);

// Which times are free, and the rules the calendar needs
app.use("/api/availability", availabilityRouter);
app.use("/api/settings", settingsRouter);

// Creating bookings
app.use("/api/appointments", appointmentsRouter);

// The homepage photos and videos (public)
app.use("/api/media", mediaRouter);

// The owner's login and dashboard data (all protected)
app.use("/api/admin", adminRouter);

// ---- Anything else: not found ----------------------------------------------------
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// ---- Errors: log the details privately, tell the visitor as little as possible ----
app.use((err, req, res, next) => {
  console.error(err.message);
  // Broken or oversized JSON sent by a client
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The request could not be read." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "The request is too large." });
  }
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Origin not allowed" });
  }
  res.status(500).json({ message: "Something went wrong" });
});

// ---- Start: connect to the database first, then accept visitors ------------------
async function start() {
  try {
    await connectDB();
    await seedServicesIfEmpty();
    await seedSettingsIfMissing();
    await seedAdminIfMissing();
    await seedMediaIfEmpty();

    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      console.warn("JWT_SECRET is missing or too short: admin login is disabled.");
    }

    // Build the database indexes BEFORE accepting bookings. The unique index on
    // appointment cells is what makes double-booking impossible, so if it
    // cannot be built we refuse to start rather than run unprotected.
    await Appointment.init();
    console.log("Appointment indexes ready");

    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
      startReminderScheduler();
    });
  } catch (error) {
    console.error("Could not start the server:", error.message);
    process.exit(1); // stop, so Render shows the failure in its logs
  }
}

start();
