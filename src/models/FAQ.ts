import { Schema } from "mongoose";
import { model } from "./_util";
export interface IFAQ { question: string; answer: string; sortOrder: number; isPublished: boolean }
const s = new Schema<IFAQ>(
  {
    question: { type: String, required: true, maxlength: 300 },
    answer: { type: String, required: true, maxlength: 3000 },
    sortOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);
s.index({ isPublished: 1, sortOrder: 1 });
export const FAQ = model("FAQ", s);
