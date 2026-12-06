import mongoose, { Document, Schema } from "mongoose";

export interface IChatMessage {
  role: "user" | "assistant";
  content: string;
  recommendedProductIds?: string[];
  isOutOfScope?: boolean;
  unanswered?: boolean;
  timestamp: Date;
}

export interface IChatConversation extends Document {
  sessionId: string;
  language: "ar" | "en";
  messages: IChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const chatMessageSchema = new Schema<IChatMessage>(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    recommendedProductIds: { type: [String], default: [] },
    isOutOfScope: { type: Boolean, default: false },
    unanswered: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const chatConversationSchema = new Schema<IChatConversation>(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    language: { type: String, enum: ["ar", "en"], default: "ar" },
    messages: { type: [chatMessageSchema], default: [] },
  },
  { timestamps: true }
);

export const ChatConversation = mongoose.model<IChatConversation>("ChatConversation", chatConversationSchema);
