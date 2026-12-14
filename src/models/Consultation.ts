import { Schema } from "mongoose";
import { model } from "./_util";
import { CONSULTATION_STATUSES, TIMEZONE } from "@/constants/site";
export interface IConsultation {
  fullName: string; email: string; phone: string; mortgageService: string;
  preferredDate: string; preferredTime: string; confirmedDate?: Date; timezone: string;
  message?: string; consent: boolean; status: (typeof CONSULTATION_STATUSES)[number]; internalNotes: string;
  notificationStatus: "pending" | "sent" | "failed" | "skipped"; notificationError?: string; dedupeKey: string;
}
const s = new Schema<IConsultation>(
  {
    fullName: { type: String, required: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, maxlength: 200 },
    phone: { type: String, required: true, maxlength: 40 },
    mortgageService: { type: String, required: true },
    preferredDate: { type: String, required: true }, // YYYY-MM-DD in America/Toronto
    preferredTime: { type: String, required: true },
    confirmedDate: Date,
    timezone: { type: String, default: TIMEZONE },
    message: { type: String, maxlength: 3000 },
    consent: { type: Boolean, required: true },
    status: { type: String, enum: CONSULTATION_STATUSES, default: "Pending" },
    internalNotes: { type: String, default: "", maxlength: 5000 },
    notificationStatus: { type: String, enum: ["pending", "sent", "failed", "skipped"], default: "pending" },
    notificationError: String,
    dedupeKey: { type: String, index: true },
  },
  { timestamps: true }
);
s.index({ status: 1, createdAt: -1 });
export const Consultation = model("Consultation", s);
