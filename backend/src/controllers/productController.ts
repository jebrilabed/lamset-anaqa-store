import { Request, Response, NextFunction } from "express";
import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
import { productSchema } from "../validators/schemas.js";
import { AppError } from "../middleware/errorHandler.js";

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function getProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      size,
      color,
      featured,
      bestSeller,
      newArrival,
      includeUnpublished,
      sort = "newest",
      page = "1",
      limit = "12",
    } = req.query as Record<string, string>;

    const filter: Record<string, unknown> = {};
    if (includeUnpublished !== "true") {
      filter.isPublished = true;
    }

    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) {
        filter.category = cat._id;
      } else if (/^[0-9a-fA-F]{24}$/.test(category)) {
        filter.category = category;
      }
    }

    if (featured === "true") filter.isFeatured = true;
    if (bestSeller === "true") filter.isBestSeller = true;
    if (newArrival === "true") filter.isNewArrival = true;
    if (size) filter.sizes = size.toUpperCase();

    if (color) {
      const cRegex = new RegExp(color.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.colors = { $elemMatch: { $or: [{ nameAr: cRegex }, { nameEn: cRegex }] } };
    }

    if (minPrice || maxPrice) {
      const range: Record<string, number> = {};
      if (minPrice) range.$gte = Number(minPrice);
      if (maxPrice) range.$lte = Number(maxPrice);
      filter.$or = [{ salePrice: range }, { salePrice: null, price: range }];
    }

    if (search) {
      const sRegex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$and = [
        {
          $or: [
            { nameAr: sRegex },
            { nameEn: sRegex },
            { descriptionAr: sRegex },
            { descriptionEn: sRegex },
            { sku: sRegex },
          ],
        },
      ];
    }

    let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === "price_asc") sortObj = { price: 1 };
    else if (sort === "price_desc") sortObj = { price: -1 };
    else if (sort === "bestseller") sortObj = { isBestSeller: -1, createdAt: -1 };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const queryBuilder = Product.find(filter).populate("category", "nameAr nameEn slug");
    if (includeUnpublished === "true") {
      queryBuilder.populate("merchant", "name");
    } else {
      queryBuilder.select("-merchant");
    }

    const [products, total] = await Promise.all([
      queryBuilder.sort(sortObj).skip(skip).limit(limitNum).lean(),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const slug = String(req.params.slug);
    const isId = /^[0-9a-fA-F]{24}$/.test(slug);
    const product = await Product.findOne(isId ? { _id: slug } : { slug })
      .select("-merchant")
      .populate("category", "nameAr nameEn slug")
      .lean();

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    const related = await Product.find({
      _id: { $ne: product._id },
      category: product.category?._id || product.category,
      isPublished: true,
    })
      .select("-merchant")
      .populate("category", "nameAr nameEn slug")
      .limit(4)
      .lean();

    res.json({ success: true, product, related });
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = productSchema.parse(req.body);
    const baseSlug = parsed.slug ? toSlug(parsed.slug) : toSlug(parsed.nameEn || "");
    const slug = baseSlug
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : `piece-${Date.now().toString(36)}`;
    const sku = parsed.sku?.trim() || `LA-${Date.now().toString().slice(-6)}`;
    const product = await Product.create({
      ...parsed,
      nameAr: parsed.nameAr || "",
      nameEn: parsed.nameEn || parsed.nameAr || "",
      merchant: parsed.merchant || null,
      sku,
      slug,
    });
    res.status(201).json({ success: true, product });
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const parsed = productSchema.partial().parse(req.body);
    const product = await Product.findById(id);
    if (!product) throw new AppError("Product not found", 404);

    Object.assign(product, parsed);
    await product.save();
    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError("Product not found", 404);
    res.json({ success: true, message: "Product deleted" });
  } catch (error) {
    next(error);
  }
}
