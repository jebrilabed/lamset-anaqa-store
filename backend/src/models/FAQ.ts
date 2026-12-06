import mongoose, { Document, Schema } from "mongoose";

export interface IFAQ extends Document {
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
  category: string;
  order: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const faqSchema = new Schema<IFAQ>(
  {
    questionAr: { type: String, required: true, trim: true },
    questionEn: { type: String, required: true, trim: true },
    answerAr: { type: String, required: true },
    answerEn: { type: String, required: true },
    category: { type: String, default: "general", trim: true },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const FAQ = mongoose.model<IFAQ>("FAQ", faqSchema);
