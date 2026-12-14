// Usage: npm run seed
// Inserts the default services, FAQs, page content and settings ONLY where none exist yet.
// Never overwrites edited content and never creates testimonials (only genuine ones should be added).
import "./_env";
import mongoose from "mongoose";
import { DEFAULT_FAQS, DEFAULT_SERVICES, DEFAULT_SETTINGS, PAGE_DEFS } from "../src/constants/site";
import { Service } from "../src/models/Service";
import { FAQ } from "../src/models/FAQ";
import { PageContent } from "../src/models/PageContent";
import { WebsiteSettings } from "../src/models/WebsiteSettings";

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set.");
  await mongoose.connect(process.env.MONGODB_URI);
  if ((await Service.countDocuments()) === 0) { await Service.insertMany(DEFAULT_SERVICES); console.log(`Seeded ${DEFAULT_SERVICES.length} services.`); } else console.log("Services exist — skipped.");
  if ((await FAQ.countDocuments()) === 0) { await FAQ.insertMany(DEFAULT_FAQS.map((f, i) => ({ ...f, sortOrder: i + 1 }))); console.log(`Seeded ${DEFAULT_FAQS.length} FAQs.`); } else console.log("FAQs exist — skipped.");
  for (const p of PAGE_DEFS) {
    const r = await PageContent.updateOne({ pageKey: p.pageKey }, { $setOnInsert: { pageKey: p.pageKey, title: p.label, sections: Object.fromEntries(p.fields.map((f) => [f.key, f.default])), seoTitle: p.seoTitle, seoDescription: p.seoDescription } }, { upsert: true });
    console.log(r.upsertedCount ? `Seeded page: ${p.pageKey}` : `Page ${p.pageKey} exists — skipped.`);
  }
  const s = await WebsiteSettings.updateOne({ key: "main" }, { $setOnInsert: { key: "main", data: DEFAULT_SETTINGS } }, { upsert: true });
  console.log(s.upsertedCount ? "Seeded website settings." : "Settings exist — skipped.");
  await Promise.all(mongoose.modelNames().map((n) => mongoose.model(n).syncIndexes()));
  console.log("Indexes synced.");
  await mongoose.disconnect();
}
main().catch((e) => { console.error("Error:", e.message); process.exit(1); });
