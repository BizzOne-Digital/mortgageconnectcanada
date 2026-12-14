import { Schema } from "mongoose";
import { model } from "./_util";
// Single document (key: "main"). Mixed fields keep it flexible; validated by Zod in the API.
const s = new Schema(
  { key: { type: String, default: "main", unique: true }, data: { type: Schema.Types.Mixed, default: {} } },
  { timestamps: true, minimize: false }
);
export const WebsiteSettings = model("WebsiteSettings", s);
