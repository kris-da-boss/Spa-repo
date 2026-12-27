import { Router } from "express";
import { login, me } from "../controllers/adminAuthController.js";
import { getStats } from "../controllers/adminStatsController.js";
import {
  listAppointments,
  updateAppointmentStatus,
  getMoveAvailability,
  rescheduleAppointment,
} from "../controllers/adminAppointmentsController.js";
import {
  listServices,
  getService,
  createService,
  updateService,
  deleteService,
  reorderServices,
} from "../controllers/adminServicesController.js";
import { createUploadSignature } from "../controllers/adminUploadsController.js";
import { getAdminSettings, updateAdminSettings } from "../controllers/adminSettingsController.js";
import {
  getDaySchedule,
  getMonthOverview,
  createBlock,
  deleteBlock,
} from "../controllers/adminScheduleController.js";
import {
  listMedia,
  getMedia,
  createMedia,
  updateMedia,
  deleteMedia,
  reorderMedia,
} from "../controllers/adminMediaController.js";
import { emailStatus, sendTest } from "../controllers/adminEmailController.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Mounted at /api/admin
const router = Router();

// 10 login attempts per visitor every 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many login attempts. Please wait a few minutes and try again.",
});

router.post("/login", loginLimiter, asyncHandler(login));

// Everything below this line needs a signed-in admin
router.use(requireAdmin);
router.get("/me", asyncHandler(me));
router.get("/stats", asyncHandler(getStats));
router.get("/appointments", asyncHandler(listAppointments));
router.patch("/appointments/:id/status", asyncHandler(updateAppointmentStatus));
router.get("/appointments/:id/availability", asyncHandler(getMoveAvailability));
router.patch("/appointments/:id/reschedule", asyncHandler(rescheduleAppointment));

// The schedule calendar, and time the owner blocks off
router.get("/schedule", asyncHandler(getDaySchedule));
router.get("/schedule/month", asyncHandler(getMonthOverview));
router.post("/blocks", asyncHandler(createBlock));
router.delete("/blocks/:id", asyncHandler(deleteBlock));

// Homepage photos, videos and write-ups (note: "reorder" before "/:id")
router.get("/media", asyncHandler(listMedia));
router.post("/media", asyncHandler(createMedia));
router.post("/media/reorder", asyncHandler(reorderMedia));
router.get("/media/:id", asyncHandler(getMedia));
router.patch("/media/:id", asyncHandler(updateMedia));
router.delete("/media/:id", asyncHandler(deleteMedia));

// Is email working? (and a button to send a test)
router.get("/email/status", asyncHandler(emailStatus));
router.post(
  "/email/test",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 5, message: "Please wait a few minutes before sending another test." }),
  asyncHandler(sendTest)
);

// Opening hours, booking rules and blocked dates
router.get("/settings", asyncHandler(getAdminSettings));
router.patch("/settings", asyncHandler(updateAdminSettings));

// Permission slips for uploading pictures and videos to Cloudinary
router.post("/uploads/sign", asyncHandler(createUploadSignature));

// Managing treatments (note: "reorder" must come before "/:id")
router.get("/services", asyncHandler(listServices));
router.post("/services", asyncHandler(createService));
router.post("/services/reorder", asyncHandler(reorderServices));
router.get("/services/:id", asyncHandler(getService));
router.patch("/services/:id", asyncHandler(updateService));
router.delete("/services/:id", asyncHandler(deleteService));

export default router;
