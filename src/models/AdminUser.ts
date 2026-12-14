import { Schema } from "mongoose";
import { model } from "./_util";
export interface IAdminUser { name: string; email: string; passwordHash: string; role: "owner" | "admin"; isActive: boolean; lastLoginAt?: Date }
const s = new Schema<IAdminUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["owner", "admin"], default: "admin" },
    isActive: { type: Boolean, default: true },
    lastLoginAt: Date,
  },
  { timestamps: true }
);
export const AdminUser = model("AdminUser", s);
