import { Request, Response, NextFunction } from "express";
import { getDashboardAnalytics } from "../services/analyticsService.js";

export async function getAnalytics(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await getDashboardAnalytics();
    res.json({ success: true, ...data });
  } catch (error) {
    next(error);
  }
}
