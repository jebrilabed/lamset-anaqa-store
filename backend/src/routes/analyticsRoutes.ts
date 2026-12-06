import { Router } from "express";
import { getAnalytics } from "../controllers/analyticsController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/dashboard", requireAdmin, getAnalytics);

export default router;
