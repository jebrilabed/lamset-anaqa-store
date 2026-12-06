import { Request, Response, NextFunction } from "express";
import { Category } from "../models/Category.js";
import { categorySchema } from "../validators/schemas.js";
import { AppError } from "../middleware/errorHandler.js";

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function getCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const includeInactive = req.query.includeInactive === "true";
    const filter = includeInactive ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ order: 1, createdAt: 1 }).lean();
    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = categorySchema.parse(req.body);
    const baseSlug = parsed.slug ? toSlug(parsed.slug) : toSlug(parsed.nameEn || "");
    const slug = baseSlug || `cat-${Date.now().toString(36)}`;
    const category = await Category.create({
      ...parsed,
      nameEn: parsed.nameEn || parsed.nameAr,
      slug,
    });
    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
}

export async function updateCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = categorySchema.partial().parse(req.body);
    const category = await Category.findByIdAndUpdate(req.params.id, parsed, {
      new: true,
      runValidators: true,
    });
    if (!category) throw new AppError("Category not found", 404);
    res.json({ success: true, category });
  } catch (error) {
    next(error);
  }
}

export async function deleteCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError("Category not found", 404);
    res.json({ success: true, message: "Category deleted" });
  } catch (error) {
    next(error);
  }
}
