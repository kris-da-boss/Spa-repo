import { Router } from "express";
import { listServices, getService } from "../controllers/serviceController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Everything here is mounted at /api/services in server.js
const router = Router();

router.get("/", asyncHandler(listServices));
router.get("/:slug", asyncHandler(getService));

export default router;
