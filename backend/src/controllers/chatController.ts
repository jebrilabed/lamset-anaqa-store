import { Request, Response, NextFunction } from "express";
import { chatRequestSchema } from "../validators/schemas.js";
import { handleChatMessage } from "../services/aiService.js";
import { ChatConversation } from "../models/ChatConversation.js";

export async function sendChatMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = chatRequestSchema.parse(req.body);
    const response = await handleChatMessage(parsed);
    res.json({ success: true, ...response });
  } catch (error) {
    next(error);
  }
}

export async function clearChatSession(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await ChatConversation.deleteOne({ sessionId: req.params.sessionId });
    res.json({ success: true, message: "Conversation cleared" });
  } catch (error) {
    next(error);
  }
}
