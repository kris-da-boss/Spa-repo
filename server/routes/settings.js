import { Router } from "express";
import { getPublicSettings } from "../controllers/availabilityController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Mounted at /api/settings
const router = Router();
router.get("/public", asyncHandler(getPublicSettings));

export default router;
