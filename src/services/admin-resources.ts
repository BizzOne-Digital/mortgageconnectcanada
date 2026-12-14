import "server-only";
import type { Model } from "mongoose";
import type { ZodType } from "zod";
import { TAGS } from "@/lib/cache";
import { consultationUpdateSchema, faqAdminSchema, galleryAdminSchema, inquiryUpdateSchema, serviceAdminSchema, testimonialAdminSchema } from "@/lib/validation";
import { Consultation, FAQ, GalleryImage, Inquiry, Service, Testimonial } from "@/models";

type Resource = {
  model: Model<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  create?: ZodType;
  update: ZodType;
  partialUpdate?: boolean;
  search: string[];
  filters: string[];
  sort: Record<string, 1 | -1>;
  tag?: (typeof TAGS)[keyof typeof TAGS];
  imageField?: string;
  reorderable?: boolean;
};

export const RESOURCES: Record<string, Resource> = {
  services: { model: Service, create: serviceAdminSchema, update: serviceAdminSchema, search: ["title", "slug"], filters: ["isPublished"], sort: { sortOrder: 1 }, tag: TAGS.services, imageField: "imageUrl", reorderable: true },
  testimonials: { model: Testimonial, create: testimonialAdminSchema, update: testimonialAdminSchema, search: ["clientName", "review"], filters: ["isApproved", "isPublished", "source"], sort: { sortOrder: 1, createdAt: -1 }, tag: TAGS.testimonials, imageField: "imageUrl", reorderable: true },
  gallery: { model: GalleryImage, create: galleryAdminSchema, update: galleryAdminSchema, search: ["altText", "caption", "category"], filters: ["isPublished", "category"], sort: { sortOrder: 1, createdAt: -1 }, tag: TAGS.gallery, imageField: "imageUrl", reorderable: true },
  faqs: { model: FAQ, create: faqAdminSchema, update: faqAdminSchema, search: ["question", "answer"], filters: ["isPublished"], sort: { sortOrder: 1 }, tag: TAGS.faqs, reorderable: true },
  inquiries: { model: Inquiry, update: inquiryUpdateSchema, partialUpdate: true, search: ["fullName", "email", "phone", "message"], filters: ["status", "mortgageService", "inquiryType"], sort: { createdAt: -1 } },
  consultations: { model: Consultation, update: consultationUpdateSchema, partialUpdate: true, search: ["fullName", "email", "phone"], filters: ["status", "mortgageService"], sort: { createdAt: -1 } },
};

export function getResource(name: string) {
  const r = Object.prototype.hasOwnProperty.call(RESOURCES, name) ? RESOURCES[name] : undefined;
  return r ?? null;
}
