import { Router } from "express";
import {
  placeOrder,
  getOrderByReference,
  listOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { requireAdmin } from "../middleware/auth.js";
import { orderLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.post("/", orderLimiter, placeOrder);
router.get("/reference/:orderNumber", getOrderByReference);
router.get("/", requireAdmin, listOrders);
router.patch("/:id/status", requireAdmin, updateOrderStatus);

export default router;
