import { Schema } from "mongoose";
import { model } from "./_util";
import { ICON_OPTIONS, SERVICE_OPTIONS, type ServiceData } from "@/constants/site";
const s = new Schema<Omit<ServiceData, "_id">>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9-]+$/ },
    shortDescription: { type: String, default: "", maxlength: 300 },
    description: { type: String, default: "", maxlength: 4000 },
    icon: { type: String, enum: ICON_OPTIONS, default: "House" },
    imageUrl: { type: String, default: "" },
    imageAlt: { type: String, default: "", maxlength: 200 },
    benefits: { type: [String], default: [] },
    sortOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    formOption: { type: String, enum: SERVICE_OPTIONS, default: "Other" },
  },
  { timestamps: true }
);
s.index({ isPublished: 1, sortOrder: 1 });
export const Service = model("Service", s);
