import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Merchant } from "../models/Merchant.js";
import { AppError } from "../middleware/errorHandler.js";

const merchantSchema = z.object({
  name: z.string().min(2, "اسم التاجر مطلوب"),
  phone: z.string().optional(),
  notes: z.string().optional(),
  isActive: z.boolean().optional(),
});

export async function getMerchants(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const merchants = await Merchant.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, merchants });
  } catch (error) {
    next(error);
  }
}

export async function createMerchant(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = merchantSchema.parse(req.body);
    const merchant = await Merchant.create(parsed);
    res.status(201).json({ success: true, merchant });
  } catch (error) {
    next(error);
  }
}

export async function deleteMerchant(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const deleted = await Merchant.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError("Merchant not found", 404);
    res.json({ success: true, message: "Merchant deleted" });
  } catch (error) {
    next(error);
  }
}
