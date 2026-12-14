import "server-only";
import { unstable_cache } from "next/cache";
import { dbConnect, isDbConfigured } from "./mongodb";
import { TAGS } from "./cache";
import { DEFAULT_FAQS, DEFAULT_SERVICES, DEFAULT_SETTINGS, PAGE_DEFS, type ServiceData, type SiteSettings } from "@/constants/site";
import { FAQ, GalleryImage, PageContent, Service, Testimonial, WebsiteSettings } from "@/models";

const REVALIDATE = 3600; // Safety net; admin edits revalidate tags immediately.

async function safe<T>(fallback: T, fn: () => Promise<T>): Promise<T> {
  if (!isDbConfigured()) return fallback;
  try {
    await dbConnect();
    return await fn();
  } catch (err) {
    console.error("[data] falling back to defaults:", (err as Error).message);
    return fallback;
  }
}

export const getSettings = unstable_cache(
  async (): Promise<SiteSettings> =>
    safe(DEFAULT_SETTINGS, async () => {
      const doc = await WebsiteSettings.findOne({ key: "main" }, { data: 1 }).lean();
      const data = (doc?.data ?? {}) as Partial<SiteSettings>;
      return { ...DEFAULT_SETTINGS, ...data, socialLinks: { ...DEFAULT_SETTINGS.socialLinks, ...(data.socialLinks ?? {}) }, defaultSEO: { ...DEFAULT_SETTINGS.defaultSEO, ...(data.defaultSEO ?? {}) } };
    }),
  ["settings"],
  { tags: [TAGS.settings], revalidate: REVALIDATE }
);

export type PageData = { seoTitle: string; seoDescription: string; s: Record<string, string | boolean> };

export const getPage = unstable_cache(
  async (pageKey: string): Promise<PageData> => {
    const def = PAGE_DEFS.find((p) => p.pageKey === pageKey)!;
    const defaults: PageData = { seoTitle: def.seoTitle, seoDescription: def.seoDescription, s: Object.fromEntries(def.fields.map((f) => [f.key, f.default])) };
    return safe(defaults, async () => {
      const doc = await PageContent.findOne({ pageKey }, { sections: 1, seoTitle: 1, seoDescription: 1 }).lean();
      if (!doc) return defaults;
      const s = { ...defaults.s };
      for (const f of def.fields) {
        const v = (doc.sections ?? {})[f.key];
        if (v !== undefined && v !== null && !(f.type !== "toggle" && f.type !== "image" && v === "")) s[f.key] = v;
      }
      return { seoTitle: doc.seoTitle || defaults.seoTitle, seoDescription: doc.seoDescription || defaults.seoDescription, s };
    });
  },
  ["page"],
  { tags: [TAGS.pages], revalidate: REVALIDATE }
);

export const getServices = unstable_cache(
  async (): Promise<ServiceData[]> =>
    safe(DEFAULT_SERVICES, async () => {
      const total = await Service.estimatedDocumentCount();
      if (total === 0) return DEFAULT_SERVICES;
      const rows = await Service.find({ isPublished: true }, { createdAt: 0, updatedAt: 0, __v: 0 }).sort({ sortOrder: 1 }).lean();
      return rows.map((r) => ({ ...r, _id: String(r._id) })) as ServiceData[];
    }),
  ["services"],
  { tags: [TAGS.services], revalidate: REVALIDATE }
);

export type PublicTestimonial = { _id: string; clientName: string; rating?: number; review: string; imageUrl?: string; isFeatured: boolean };
export const getTestimonials = unstable_cache(
  async (): Promise<PublicTestimonial[]> =>
    safe([], async () => {
      const rows = await Testimonial.find({ isApproved: true, isPublished: true }, { clientName: 1, rating: 1, review: 1, imageUrl: 1, isFeatured: 1 })
        .sort({ isFeatured: -1, sortOrder: 1, createdAt: -1 })
        .limit(60)
        .lean();
      return rows.map((r) => ({ _id: String(r._id), clientName: r.clientName, rating: r.rating, review: r.review, imageUrl: r.imageUrl, isFeatured: r.isFeatured }));
    }),
  ["testimonials"],
  { tags: [TAGS.testimonials], revalidate: REVALIDATE }
);

export type PublicImage = { _id: string; imageUrl: string; altText: string; caption: string; category: string; isFeatured: boolean };
export const getGallery = unstable_cache(
  async (): Promise<PublicImage[]> =>
    safe([], async () => {
      const rows = await GalleryImage.find({ isPublished: true }, { imageUrl: 1, altText: 1, caption: 1, category: 1, isFeatured: 1 }).sort({ sortOrder: 1, createdAt: -1 }).limit(100).lean();
      return rows.map((r) => ({ _id: String(r._id), imageUrl: r.imageUrl, altText: r.altText, caption: r.caption ?? "", category: r.category ?? "", isFeatured: r.isFeatured }));
    }),
  ["gallery"],
  { tags: [TAGS.gallery], revalidate: REVALIDATE }
);

export const getFaqs = unstable_cache(
  async (): Promise<{ question: string; answer: string }[]> =>
    safe(DEFAULT_FAQS, async () => {
      const total = await FAQ.estimatedDocumentCount();
      if (total === 0) return DEFAULT_FAQS;
      return FAQ.find({ isPublished: true }, { question: 1, answer: 1, _id: 0 }).sort({ sortOrder: 1 }).lean();
    }),
  ["faqs"],
  { tags: [TAGS.faqs], revalidate: REVALIDATE }
);
