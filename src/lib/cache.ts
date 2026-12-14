import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";

export const TAGS = {
  pages: "pages",
  services: "services",
  testimonials: "testimonials",
  gallery: "gallery",
  faqs: "faqs",
  settings: "website-settings",
} as const;

const PUBLIC_ROUTES = ["/", "/about", "/services", "/testimonials", "/contact"];

export function invalidate(...tags: (typeof TAGS)[keyof typeof TAGS][]) {
  for (const t of tags) revalidateTag(t);
  // Settings and page content appear in the shared layout (header/footer), so refresh all public routes.
  for (const p of PUBLIC_ROUTES) revalidatePath(p);
}
