import { Schema } from "mongoose";
import { model } from "./_util";
// Shared rate-limit counters so limits hold across serverless instances.
const s = new Schema<{ key: string; count: number; expiresAt: Date }>({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
});
s.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const RateLimit = model("RateLimit", s);
