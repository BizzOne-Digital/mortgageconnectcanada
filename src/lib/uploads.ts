import "server-only";
import { dbConnect } from "./mongodb";
import { UPLOAD_FOLDERS } from "@/constants/site";
import { GalleryImage, PageContent, Service, StoredUpload, Testimonial, WebsiteSettings } from "@/models";

export const UPLOAD_URL_PREFIX = "/api/uploads/";
// Vercel Functions reject request bodies above ~4.5 MB. Images are compressed in the browser first,
// and the server enforces this transport ceiling regardless of MAX_IMAGE_SIZE_MB.
export const TRANSPORT_LIMIT_BYTES = 4 * 1024 * 1024;
export function maxOriginalBytes() {
  return Math.max(1, Number(process.env.MAX_IMAGE_SIZE_MB || 8)) * 1024 * 1024;
}

const SIGS: { mime: string; ext: string; test: (b: Buffer) => boolean }[] = [
  { mime: "image/jpeg", ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: "image/png", ext: "png", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: "image/webp", ext: "webp", test: (b) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP" },
  { mime: "image/avif", ext: "avif", test: (b) => b.subarray(4, 8).toString("latin1") === "ftyp" && /^avi[fs]$/.test(b.subarray(8, 12).toString("latin1")) },
];

/** Detects image type from magic bytes. Returns null for anything else (SVG, HTML, executables...). */
export function sniffImage(buf: Buffer) {
  if (buf.length < 12) return null;
  return SIGS.find((s) => s.test(buf)) ?? null;
}

export const FOLDER_RE = new RegExp(`^(${UPLOAD_FOLDERS.join("|")})$`);
export const FILENAME_RE = /^[a-f0-9-]{36}\.(jpg|png|webp|avif)$/;

export function parseUploadUrl(url: string) {
  if (!url?.startsWith(UPLOAD_URL_PREFIX)) return null;
  const [folder, filename, ...rest] = url.slice(UPLOAD_URL_PREFIX.length).split("?")[0].split("/");
  if (rest.length || !FOLDER_RE.test(folder) || !FILENAME_RE.test(filename)) return null;
  return { folder, filename };
}

/** True if any content document still points at the URL. */
export async function isUploadReferenced(url: string) {
  await dbConnect();
  const [svc, tst, gal] = await Promise.all([
    Service.exists({ imageUrl: url }),
    Testimonial.exists({ imageUrl: url }),
    GalleryImage.exists({ imageUrl: url }),
  ]);
  if (svc || tst || gal) return true;
  const [pages, settings] = await Promise.all([PageContent.find({}, { sections: 1 }).lean(), WebsiteSettings.findOne({ key: "main" }, { data: 1 }).lean()]);
  const haystack = JSON.stringify(pages) + JSON.stringify(settings ?? {});
  return haystack.includes(url);
}

/** Deletes the stored file only when nothing references it any more. */
export async function releaseUpload(url: string | undefined | null) {
  if (!url) return false;
  const parsed = parseUploadUrl(url);
  if (!parsed) return false; // Static /images/... assets are never deleted.
  if (await isUploadReferenced(url)) return false;
  await StoredUpload.deleteOne(parsed);
  return true;
}
