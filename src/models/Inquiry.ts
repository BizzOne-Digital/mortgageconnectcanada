import { Schema } from "mongoose";
import { model } from "./_util";
import { INQUIRY_STATUSES } from "@/constants/site";
export interface IInquiry {
  fullName: string; email: string; phone: string;
  inquiryType: "contact" | "quote";
  mortgageService: string; preferredContactMethod?: string;
  estimatedPropertyPrice?: number; estimatedMortgageAmount?: number; estimatedDownPayment?: number;
  preferredContactTime?: string; message?: string; consent: boolean;
  status: (typeof INQUIRY_STATUSES)[number]; internalNotes: string;
  notificationStatus: "pending" | "sent" | "failed" | "skipped"; notificationError?: string;
  dedupeKey: string; sourcePage?: string; createdAt?: Date;
}
const s = new Schema<IInquiry>(
  {
    fullName: { type: String, required: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, maxlength: 200 },
    phone: { type: String, required: true, maxlength: 40 },
    inquiryType: { type: String, enum: ["contact", "quote"], required: true },
    mortgageService: { type: String, required: true },
    preferredContactMethod: String,
    estimatedPropertyPrice: Number,
    estimatedMortgageAmount: Number,
    estimatedDownPayment: Number,
    preferredContactTime: String,
    message: { type: String, maxlength: 3000 },
    consent: { type: Boolean, required: true },
    status: { type: String, enum: INQUIRY_STATUSES, default: "New" },
    internalNotes: { type: String, default: "", maxlength: 5000 },
    notificationStatus: { type: String, enum: ["pending", "sent", "failed", "skipped"], default: "pending" },
    notificationError: String,
    dedupeKey: { type: String, index: true },
    sourcePage: String,
  },
  { timestamps: true }
);
s.index({ inquiryType: 1, status: 1, createdAt: -1 });
s.index({ mortgageService: 1 });
export const Inquiry = model("Inquiry", s);
