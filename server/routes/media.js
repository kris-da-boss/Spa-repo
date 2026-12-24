import { Router } from "express";
import { getPublicMedia } from "../controllers/mediaController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Mounted at /api/media
const router = Router();
router.get("/", asyncHandler(getPublicMedia));

export default router;
