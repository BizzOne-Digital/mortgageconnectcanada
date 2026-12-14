import { Schema } from "mongoose";
import { model } from "./_util";
export interface IPageContent { pageKey: string; title: string; sections: Record<string, string | boolean>; seoTitle: string; seoDescription: string; published: boolean }
const s = new Schema<IPageContent>(
  {
    pageKey: { type: String, required: true, unique: true },
    title: { type: String, default: "" },
    sections: { type: Schema.Types.Mixed, default: {} },
    seoTitle: { type: String, default: "", maxlength: 120 },
    seoDescription: { type: String, default: "", maxlength: 300 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, minimize: false }
);
export const PageContent = model("PageContent", s);
