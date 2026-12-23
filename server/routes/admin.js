import { Router } from "express";
import { login, me } from "../controllers/adminAuthController.js";
import { getStats } from "../controllers/adminStatsController.js";
import {
  listAppointments,
  updateAppointmentStatus,
  getMoveAvailability,
  rescheduleAppointment,
} from "../controllers/adminAppointmentsController.js";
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

export default router;
