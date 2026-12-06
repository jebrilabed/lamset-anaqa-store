import { Router } from "express";
import { sendChatMessage, clearChatSession } from "../controllers/chatController.js";
import { chatLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.post("/message", chatLimiter, sendChatMessage);
router.delete("/session/:sessionId", clearChatSession);

export default router;
