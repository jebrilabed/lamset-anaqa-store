import { Router } from "express";
import {
  getPublicSettings,
  updateStoreSettings,
  subscribeNewsletter,
} from "../controllers/settingsController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", getPublicSettings);
router.put("/", requireAdmin, updateStoreSettings);
router.post("/newsletter", subscribeNewsletter);

export default router;
