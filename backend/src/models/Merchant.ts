import mongoose, { Document, Schema } from "mongoose";

export interface IMerchant extends Document {
  name: string;
  phone?: string;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const merchantSchema = new Schema<IMerchant>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, default: "", trim: true },
    notes: { type: String, default: "", trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Merchant = mongoose.model<IMerchant>("Merchant", merchantSchema);
