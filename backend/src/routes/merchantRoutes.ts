import { Router } from "express";
import { getMerchants, createMerchant, deleteMerchant } from "../controllers/merchantController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

router.use(requireAdmin);
router.get("/", getMerchants);
router.post("/", createMerchant);
router.delete("/:id", deleteMerchant);

export default router;
