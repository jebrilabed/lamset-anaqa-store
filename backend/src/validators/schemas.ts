import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const categorySchema = z.object({
  nameAr: z.string().min(2),
  nameEn: z.string().optional(),
  slug: z.string().min(2).optional(),
  descriptionAr: z.string().optional(),
  descriptionEn: z.string().optional(),
  image: z.string().optional(),
  order: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const productSchema = z.object({
  nameAr: z.string().optional().default(""),
  nameEn: z.string().optional().default(""),
  slug: z.string().min(2).optional(),
  sku: z.string().optional(),
  descriptionAr: z.string().optional().default(""),
  descriptionEn: z.string().optional().default(""),
  materialAr: z.string().optional(),
  materialEn: z.string().optional(),
  category: z.string().min(1),
  merchant: z.string().nullable().optional(),
  price: z.number().positive(),
  salePrice: z.number().positive().nullable().optional(),
  images: z.array(z.string().min(1)).min(1),
  attachments: z
    .array(
      z.object({
        url: z.string().min(1),
        name: z.string().default("attachment"),
        type: z.enum(["image", "video"]).default("image"),
      })
    )
    .default([]),
  colors: z
    .array(
      z.object({
        nameAr: z.string().min(1),
        nameEn: z.string().min(1),
        hex: z.string().min(4),
      })
    )
    .default([]),
  sizes: z.array(z.string().min(1)).default([]),
  variants: z
    .array(
      z.object({
        size: z.string().min(1),
        color: z.string().min(1),
        stock: z.number().int().min(0),
        sku: z.string().optional(),
      })
    )
    .default([]),
  isFeatured: z.boolean().optional(),
  isBestSeller: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  sizeGuideNotesAr: z.string().optional(),
  sizeGuideNotesEn: z.string().optional(),
});

export const createOrderSchema = z.object({
  customer: z.object({
    fullName: z.string().min(2, "Full name is required"),
    phone: z.string().min(7, "Valid phone number is required"),
    city: z.string().min(2, "City is required"),
    area: z.string().min(2, "Area is required"),
    address: z.string().min(4, "Full address is required"),
    notes: z.string().max(500).optional(),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        size: z.string().min(1),
        colorEn: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1),
  idempotencyKey: z.string().optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(["new", "confirmed", "processing", "shipped", "delivered", "cancelled"]),
  internalNotes: z.string().max(1000).optional(),
});

export const chatRequestSchema = z.object({
  sessionId: z.string().min(4).max(100),
  message: z.string().min(1).max(800),
  language: z.enum(["ar", "en"]).default("ar"),
});

export const faqSchema = z.object({
  questionAr: z.string().min(3),
  questionEn: z.string().min(3),
  answerAr: z.string().min(3),
  answerEn: z.string().min(3),
  category: z.string().optional(),
  order: z.number().int().optional(),
  isPublished: z.boolean().optional(),
});
