import { Schema, Types } from "mongoose";
import { model } from "./_util";
export interface IAdminSession { userId: Types.ObjectId; tokenHash: string; expiresAt: Date }
const s = new Schema<IAdminSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);
s.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const AdminSession = model("AdminSession", s);
