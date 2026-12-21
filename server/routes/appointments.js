import { Router } from "express";
import { createAppointment } from "../controllers/appointmentController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Mounted at /api/appointments
const router = Router();
router.post("/", asyncHandler(createAppointment));

export default router;
