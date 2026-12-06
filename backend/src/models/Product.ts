import mongoose, { Document, Schema, Types } from "mongoose";

export interface IProductColor {
  nameAr: string;
  nameEn: string;
  hex: string;
}

export interface IProductAttachment {
  url: string;
  name: string;
  type: "image" | "video";
}

export interface IProductVariant {
  size: string;
  color: string; // color nameEn
  stock: number;
  sku?: string;
}

export interface IProduct extends Document {
  nameAr: string;
  nameEn: string;
  slug: string;
  sku: string;
  descriptionAr: string;
  descriptionEn: string;
  materialAr?: string;
  materialEn?: string;
  category: Types.ObjectId;
  merchant?: Types.ObjectId | null;
  price: number;
  salePrice?: number | null;
  images: string[];
  attachments: IProductAttachment[];
  colors: IProductColor[];
  sizes: string[];
  variants: IProductVariant[];
  totalStock: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isPublished: boolean;
  sizeGuideNotesAr?: string;
  sizeGuideNotesEn?: string;
  createdAt: Date;
  updatedAt: Date;
}

const productColorSchema = new Schema<IProductColor>(
  {
    nameAr: { type: String, required: true, trim: true },
    nameEn: { type: String, required: true, trim: true },
    hex: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productVariantSchema = new Schema<IProductVariant>(
  {
    size: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    sku: { type: String, trim: true },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    nameAr: { type: String, required: true, trim: true },
    nameEn: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, unique: true, uppercase: true, trim: true },
    descriptionAr: { type: String, default: "" },
    descriptionEn: { type: String, default: "" },
    materialAr: { type: String, default: "" },
    materialEn: { type: String, default: "" },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    merchant: { type: Schema.Types.ObjectId, ref: "Merchant", default: null },
    price: { type: Number, required: true, min: 0 },
    salePrice: { type: Number, min: 0, default: null },
    images: { type: [String], required: true, validate: [(v: string[]) => v.length > 0, "At least one image is required"] },
    attachments: {
      type: [
        {
          url: { type: String, required: true },
          name: { type: String, default: "attachment" },
          type: { type: String, enum: ["image", "video"], default: "image" },
        },
      ],
      default: [],
    },
    colors: { type: [productColorSchema], default: [] },
    sizes: { type: [String], default: [] },
    variants: { type: [productVariantSchema], default: [] },
    totalStock: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
    sizeGuideNotesAr: { type: String, default: "" },
    sizeGuideNotesEn: { type: String, default: "" },
  },
  { timestamps: true }
);

productSchema.pre("save", function (next) {
  if (this.variants && this.variants.length > 0) {
    this.totalStock = this.variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0);
  }
  next();
});

productSchema.index({ category: 1, isPublished: 1 });
productSchema.index({ isFeatured: 1, isBestSeller: 1, isNewArrival: 1 });
productSchema.index({ price: 1, salePrice: 1 });
productSchema.index({ nameAr: "text", nameEn: "text", descriptionAr: "text", descriptionEn: "text" });

export const Product = mongoose.model<IProduct>("Product", productSchema);
