import { Router } from "express";
import { getFAQs, createFAQ, updateFAQ, deleteFAQ } from "../controllers/faqController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", getFAQs);
router.post("/", requireAdmin, createFAQ);
router.put("/:id", requireAdmin, updateFAQ);
router.delete("/:id", requireAdmin, deleteFAQ);

export default router;
