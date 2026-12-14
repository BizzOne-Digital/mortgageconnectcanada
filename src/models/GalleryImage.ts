import { Schema } from "mongoose";
import { model } from "./_util";
export interface IGalleryImage { imageUrl: string; altText: string; caption?: string; category?: string; sortOrder: number; isPublished: boolean; isFeatured: boolean }
const s = new Schema<IGalleryImage>(
  {
    imageUrl: { type: String, required: true },
    altText: { type: String, required: true, maxlength: 200 },
    caption: { type: String, default: "", maxlength: 300 },
    category: { type: String, default: "", maxlength: 60 },
    sortOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);
s.index({ isPublished: 1, sortOrder: 1 });
export const GalleryImage = model("GalleryImage", s);
