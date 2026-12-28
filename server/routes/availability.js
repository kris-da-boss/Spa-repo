import { Router } from "express";
import { getAvailability } from "../controllers/availabilityController.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { rateLimit } from "../middleware/rateLimit.js";

// Mounted at /api/availability
const router = Router();
// Looking at free times: 200 checks per visitor every 15 minutes
const availabilityLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: "Too many requests. Please wait a few minutes and try again.",
});

router.get("/", availabilityLimiter, asyncHandler(getAvailability));

export default router;
