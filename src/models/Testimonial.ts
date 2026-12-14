import { Schema } from "mongoose";
import { model } from "./_util";
export interface ITestimonial { clientName: string; rating?: number; review: string; imageUrl?: string; source: "admin" | "website"; isApproved: boolean; isPublished: boolean; isFeatured: boolean; sortOrder: number }
const s = new Schema<ITestimonial>(
  {
    clientName: { type: String, required: true, maxlength: 100 },
    rating: { type: Number, min: 1, max: 5 },
    review: { type: String, required: true, maxlength: 2000 },
    imageUrl: { type: String, default: "" },
    source: { type: String, enum: ["admin", "website"], default: "admin" },
    isApproved: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);
s.index({ isApproved: 1, isPublished: 1, sortOrder: 1 });
export const Testimonial = model("Testimonial", s);
