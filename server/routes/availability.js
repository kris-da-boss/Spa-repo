import { Router } from "express";
import { getAvailability } from "../controllers/availabilityController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Mounted at /api/availability
const router = Router();
router.get("/", asyncHandler(getAvailability));

export default router;
