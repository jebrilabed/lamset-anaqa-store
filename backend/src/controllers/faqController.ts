import { Request, Response, NextFunction } from "express";
import { FAQ } from "../models/FAQ.js";
import { faqSchema } from "../validators/schemas.js";
import { AppError } from "../middleware/errorHandler.js";

export async function getFAQs(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const includeUnpublished = req.query.includeUnpublished === "true";
    const filter = includeUnpublished ? {} : { isPublished: true };
    const faqs = await FAQ.find(filter).sort({ order: 1, createdAt: 1 }).lean();
    res.json({ success: true, faqs });
  } catch (error) {
    next(error);
  }
}

export async function createFAQ(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = faqSchema.parse(req.body);
    const faq = await FAQ.create(parsed);
    res.status(201).json({ success: true, faq });
  } catch (error) {
    next(error);
  }
}

export async function updateFAQ(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = faqSchema.partial().parse(req.body);
    const faq = await FAQ.findByIdAndUpdate(req.params.id, parsed, { new: true });
    if (!faq) throw new AppError("FAQ not found", 404);
    res.json({ success: true, faq });
  } catch (error) {
    next(error);
  }
}

export async function deleteFAQ(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const deleted = await FAQ.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError("FAQ not found", 404);
    res.json({ success: true, message: "FAQ deleted" });
  } catch (error) {
    next(error);
  }
}
