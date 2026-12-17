// One-off: applies the client's December 2026 change list to an existing database (safe to re-run).
import "./_env";
import mongoose from "mongoose";
import { DEFAULT_SERVICES, DEFAULT_SETTINGS, PAGE_DEFS } from "../src/constants/site";
import { Service } from "../src/models/Service";
import { PageContent } from "../src/models/PageContent";
import { WebsiteSettings } from "../src/models/WebsiteSettings";

const def = (page: string, key: string) => PAGE_DEFS.find((p) => p.pageKey === page)!.fields.find((f) => f.key === key)!.default;

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set.");
  await mongoose.connect(process.env.MONGODB_URI);
  const s = await WebsiteSettings.findOne({ key: "main" });
  if (s) {
    const d: Record<string, any> = { ...(s.data ?? {}) }; // eslint-disable-line @typescript-eslint/no-explicit-any
    for (const k of ["brokerageAddress", "brokeragePhone", "brokerageLogoUrl", "whatsapp", "promoText", "ratesNote"] as const) if (!d[k]) d[k] = DEFAULT_SETTINGS[k];
    d.socialLinks = { ...DEFAULT_SETTINGS.socialLinks, ...(d.socialLinks ?? {}) };
    for (const k of ["instagram", "tiktok"] as const) if (!d.socialLinks[k]) d.socialLinks[k] = DEFAULT_SETTINGS.socialLinks[k];
    d.agentInstagram = ""; // client asked to remove the personal Instagram link
    s.data = d; s.markModified("data"); await s.save();
  }
  await PageContent.updateOne({ pageKey: "home" }, { $set: { "sections.heroHeadline": def("home", "heroHeadline"), "sections.aboutImage": def("home", "aboutImage") } });
  await Service.updateOne({ slug: "renewals-switches" }, { $set: { imageAlt: "Professional reviewing mortgage paperwork at a desk" } });
  await PageContent.updateOne({ pageKey: "about" }, { $set: { "sections.agentBio": def("about", "agentBio"), "sections.agentPhoto": def("about", "agentPhoto") } });
  for (const svc of DEFAULT_SERVICES) await Service.updateOne({ slug: svc.slug, imageUrl: svc.imageUrl }, { $set: { imageAlt: svc.imageAlt } });
  await Service.updateOne({ slug: "commercial-mortgages", imageUrl: "/images/services/investment.webp" }, { $set: { imageUrl: "", imageAlt: "" } });
  const c = DEFAULT_SERVICES.find((x) => x.slug === "commercial-mortgages")!;
  if (!(await Service.exists({ slug: c.slug }))) await Service.create(c);
  console.log("Client updates applied.");
  await mongoose.disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
