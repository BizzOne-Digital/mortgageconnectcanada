import { z } from "zod";
import { CONSULTATION_STATUSES, ICON_OPTIONS, INQUIRY_STATUSES, SERVICE_OPTIONS } from "@/constants/site";

const name = z.string().trim().min(2, "Please enter your full name.").max(120);
const email = z.string().trim().toLowerCase().email("Please enter a valid email address.").max(200);
const phone = z
  .string()
  .trim()
  .regex(/^[+()\d\s.-]{7,25}$/, "Please enter a valid phone number.")
  .refine((v) => v.replace(/\D/g, "").length >= 10, "Please enter a 10-digit phone number.");
const service = z.enum(SERVICE_OPTIONS, { message: "Please choose a mortgage service." });
const consent = z.literal(true, { message: "Please confirm consent so we can contact you." });
const message = z.string().trim().max(3000, "Message is too long (3000 characters max).").optional().default("");
// Optional money fields arrive as strings from forms.
const money = z
  .union([z.string(), z.number()])
  .optional()
  .transform((v, ctx) => {
    if (v === undefined || v === "") return undefined;
    const n = typeof v === "number" ? v : Number(String(v).replace(/[$,\s]/g, ""));
    if (!Number.isFinite(n) || n < 0 || n > 100_000_000) {
      ctx.addIssue({ code: "custom", message: "Please enter a valid amount." });
      return z.NEVER;
    }
    return Math.round(n);
  });
// Honeypot: must stay empty. Timing: form must be open > 3 seconds.
const antiSpam = { company: z.string().max(0).optional().default(""), startedAt: z.number().optional() };

export const contactSchema = z.object({
  fullName: name,
  email,
  phone,
  preferredContactMethod: z.enum(["Phone", "Email", "Either"]).default("Either"),
  mortgageService: service,
  estimatedPropertyPrice: money,
  estimatedDownPayment: money,
  preferredContactTime: z.string().trim().max(100).optional().default(""),
  message,
  consent,
  ...antiSpam,
});
export const quoteSchema = z.object({ fullName: name, email, phone, mortgageService: service, estimatedMortgageAmount: money, message, consent, ...antiSpam });
export const consultationSchema = z.object({
  fullName: name,
  email,
  phone,
  mortgageService: service,
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a preferred date."),
  preferredTime: z.enum(["Morning (9am–12pm)", "Afternoon (12pm–4pm)", "Evening (4pm–7pm)"], { message: "Please choose a preferred time." }),
  message,
  consent,
  ...antiSpam,
});
export const testimonialSubmitSchema = z.object({
  clientName: name,
  rating: z.coerce.number().int().min(1).max(5).optional(),
  review: z.string().trim().min(20, "Please write at least 20 characters.").max(2000),
  consent: z.literal(true, { message: "Please confirm we may publish your feedback." }),
  ...antiSpam,
});
export const loginSchema = z.object({ email, password: z.string().min(1, "Password is required.").max(200) });

// ---- Admin schemas ----
const url = z.string().trim().max(500).refine((v) => v === "" || v.startsWith("/") || /^https:\/\//.test(v), "Use a site path or https URL.");
export const serviceAdminSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and dashes only."),
  shortDescription: z.string().trim().max(300).default(""),
  description: z.string().trim().max(4000).default(""),
  icon: z.enum(ICON_OPTIONS),
  imageUrl: url.default(""),
  imageAlt: z.string().trim().max(200).default(""),
  benefits: z.array(z.string().trim().min(1).max(200)).max(12).default([]),
  sortOrder: z.coerce.number().int().default(0),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  formOption: z.enum(SERVICE_OPTIONS).default("Other"),
});
export const testimonialAdminSchema = z.object({
  clientName: z.string().trim().min(2).max(100),
  rating: z.union([z.coerce.number().int().min(1).max(5), z.literal(""), z.null()]).optional().transform((v) => (v === "" || v === null ? undefined : v)),
  review: z.string().trim().min(5).max(2000),
  imageUrl: url.default(""),
  isApproved: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
});
export const galleryAdminSchema = z.object({
  imageUrl: url.refine((v) => v !== "", "Please upload an image."),
  altText: z.string().trim().min(3, "Alt text is required.").max(200),
  caption: z.string().trim().max(300).default(""),
  category: z.string().trim().max(60).default(""),
  sortOrder: z.coerce.number().int().default(0),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});
export const faqAdminSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(3000),
  sortOrder: z.coerce.number().int().default(0),
  isPublished: z.boolean().default(true),
});
export const inquiryUpdateSchema = z.object({ status: z.enum(INQUIRY_STATUSES).optional(), internalNotes: z.string().max(5000).optional() });
export const consultationUpdateSchema = z.object({
  status: z.enum(CONSULTATION_STATUSES).optional(),
  internalNotes: z.string().max(5000).optional(),
  confirmedDate: z.union([z.string().datetime({ offset: true }), z.literal(""), z.null()]).optional(),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});
export const settingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  logoUrl: url.default(""),
  phone: z.string().trim().min(7).max(40),
  phoneDisplay: z.string().trim().min(7).max(40),
  email: z.string().trim().email(),
  serviceArea: z.string().trim().max(120),
  mortgageAgent: z.string().trim().max(120),
  agentTitle: z.string().trim().max(120),
  agentLicense: z.string().trim().max(60),
  brokerageName: z.string().trim().max(160),
  brokerageLicense: z.string().trim().max(60),
  brokerageAddress: z.string().trim().max(200).default(""),
  brokeragePhone: z.string().trim().max(40).default(""),
  brokerageLogoUrl: url.default(""),
  whatsapp: z.string().trim().regex(/^\d{0,15}$/, "Digits only, with country code (e.g. 16473891711).").default(""),
  promoText: z.string().trim().max(400).default(""),
  agentInstagram: url.default(""),
  rates: z.array(z.object({ label: z.string().trim().min(1, "Enter a label.").max(60), rate: z.string().trim().min(1, "Enter a rate.").max(20) })).max(12).default([]),
  ratesNote: z.string().trim().max(400).default(""),
  ratesUpdated: z.string().trim().max(40).default(""),
  socialLinks: z.object({ facebook: url, instagram: url, tiktok: url.default(""), linkedin: url, youtube: url }),
  disclaimer: z.string().trim().max(3000),
  privacyPolicy: z.string().trim().max(20000),
  defaultSEO: z.object({ title: z.string().trim().max(120), description: z.string().trim().max(300) }),
  notifyOnSubmission: z.boolean(),
  sendAcknowledgement: z.boolean(),
});
export const pageContentSchema = z.object({
  seoTitle: z.string().trim().max(120),
  seoDescription: z.string().trim().max(300),
  sections: z.record(z.string(), z.union([z.string().max(10000), z.boolean()])),
});
export const passwordChangeSchema = z
  .object({ currentPassword: z.string().min(1), newPassword: z.string().min(12, "Use at least 12 characters.").max(200), name: z.string().trim().min(2).max(100).optional() })
  .refine((d) => /[A-Za-z]/.test(d.newPassword) && /\d/.test(d.newPassword), { message: "Include letters and numbers.", path: ["newPassword"] });

export function zodErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of err.issues) {
    const k = i.path.join(".") || "_";
    if (!out[k]) out[k] = i.message;
  }
  return out;
}
