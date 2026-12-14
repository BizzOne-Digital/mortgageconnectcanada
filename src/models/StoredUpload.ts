import { Schema } from "mongoose";
import { model } from "./_util";
export interface IStoredUpload { folder: string; filename: string; mimeType: string; size: number; data: Buffer; width?: number; height?: number }
const s = new Schema<IStoredUpload>(
  {
    folder: { type: String, required: true },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true, select: false },
    width: Number,
    height: Number,
  },
  { timestamps: true }
);
s.index({ folder: 1, filename: 1 }, { unique: true });
export const StoredUpload = model("StoredUpload", s);
