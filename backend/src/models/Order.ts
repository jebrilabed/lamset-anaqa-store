import mongoose, { Document, Schema, Types } from "mongoose";

export type OrderStatus =
  | "new"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface IOrderItem {
  product: Types.ObjectId;
  productNameAr: string;
  productNameEn: string;
  productSlug: string;
  productImage: string;
  sku: string;
  size: string;
  colorAr: string;
  colorEn: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface IOrder extends Document {
  orderNumber: string;
  customer: {
    fullName: string;
    phone: string;
    city: string;
    area: string;
    address: string;
    notes?: string;
  };
  items: IOrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  currency: string;
  paymentMethod: "cod";
  status: OrderStatus;
  internalNotes: string;
  inventoryDeducted: boolean;
  idempotencyKey?: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productNameAr: { type: String, required: true },
    productNameEn: { type: String, required: true },
    productSlug: { type: String, required: true },
    productImage: { type: String, required: true },
    sku: { type: String, required: true },
    size: { type: String, required: true },
    colorAr: { type: String, required: true },
    colorEn: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    customer: {
      fullName: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      area: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
      notes: { type: String, default: "", trim: true },
    },
    items: { type: [orderItemSchema], required: true, validate: [(v: IOrderItem[]) => v.length > 0, "Order must have items"] },
    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "ILS" },
    paymentMethod: { type: String, enum: ["cod"], default: "cod" },
    status: {
      type: String,
      enum: ["new", "confirmed", "processing", "shipped", "delivered", "cancelled"],
      default: "new",
    },
    internalNotes: { type: String, default: "" },
    inventoryDeducted: { type: Boolean, default: true },
    idempotencyKey: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ "customer.phone": 1 });

export const Order = mongoose.model<IOrder>("Order", orderSchema);
