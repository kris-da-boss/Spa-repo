import { Router } from "express";
import { runReminders } from "../controllers/cronController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Mounted at /api/cron
const router = Router();
router.get("/reminders", asyncHandler(runReminders));
router.post("/reminders", asyncHandler(runReminders));

export default router;
