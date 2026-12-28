import { Router } from "express";
import {
  createAppointment,
  lookupAppointment,
  cancelAppointment,
} from "../controllers/appointmentController.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { rateLimit } from "../middleware/rateLimit.js";

// Mounted at /api/appointments
const router = Router();

// 15 find-or-cancel attempts per visitor every 15 minutes
const lookupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: "Too many attempts. Please wait a few minutes and try again.",
});

// Making bookings: 20 per visitor per hour (plenty for a real customer)
const bookingLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: "Too many booking attempts. Please wait a while and try again, or contact us.",
});

router.post("/", bookingLimiter, asyncHandler(createAppointment));
router.post("/lookup", lookupLimiter, asyncHandler(lookupAppointment));
router.post("/cancel", lookupLimiter, asyncHandler(cancelAppointment));

export default router;
