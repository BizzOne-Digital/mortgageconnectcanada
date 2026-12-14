import { randomUUID } from "node:crypto";
import { z } from "zod";
import { handle, json } from "@/lib/api";
import { HttpError, requireAdminApi } from "@/lib/auth";
import { dbConnect } from "@/lib/mongodb";
import { FOLDER_RE, TRANSPORT_LIMIT_BYTES, maxOriginalBytes, isUploadReferenced, parseUploadUrl, sniffImage } from "@/lib/uploads";
import { StoredUpload } from "@/models";

export const runtime = "nodejs";

export const POST = handle(async (req: Request) => {
  await requireAdminApi(req);
  const len = Number(req.headers.get("content-length") || 0);
  if (len > TRANSPORT_LIMIT_BYTES + 64 * 1024) throw new HttpError(413, "Image is too large to upload. It should be compressed below 4 MB first.");
  const form = await req.formData().catch(() => {
    throw new HttpError(400, "Invalid upload.");
  });
  const file = form.get("file");
  const folder = String(form.get("folder") || "");
  if (!FOLDER_RE.test(folder)) throw new HttpError(400, "Invalid upload folder.");
  if (!(file instanceof File)) throw new HttpError(400, "No file was received.");
  if (file.size === 0) throw new HttpError(400, "The file is empty.");
  if (file.size > Math.min(TRANSPORT_LIMIT_BYTES, maxOriginalBytes())) throw new HttpError(413, "Image is too large after compression (4 MB maximum per upload).");

  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniffImage(buf);
  if (!kind) throw new HttpError(415, "Only JPEG, PNG, WebP and AVIF images are allowed.");
  if (file.type && file.type !== kind.mime) throw new HttpError(415, "File type does not match its contents.");

  const filename = `${randomUUID()}.${kind.ext}`;
  const width = Number(form.get("width")) || undefined;
  const height = Number(form.get("height")) || undefined;
  await dbConnect();
  await StoredUpload.create({ folder, filename, mimeType: kind.mime, size: buf.length, data: buf, width, height });
  return json({ success: true, url: `/api/uploads/${folder}/${filename}`, filename, size: buf.length, folder }, 201);
});

// Cleans up an upload that was never saved to content (e.g. the form save failed). Refuses referenced files.
export const DELETE = handle(async (req: Request) => {
  await requireAdminApi(req);
  const url = z.string().max(300).parse(new URL(req.url).searchParams.get("url"));
  const parsed = parseUploadUrl(url);
  if (!parsed) throw new HttpError(400, "Invalid upload URL.");
  await dbConnect();
  if (await isUploadReferenced(url)) throw new HttpError(409, "This image is still used on the website and cannot be deleted.");
  await StoredUpload.deleteOne(parsed);
  return json({ success: true });
});
