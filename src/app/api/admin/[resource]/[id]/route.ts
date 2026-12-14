import { isValidObjectId } from "mongoose";
import { handle, json, readJson } from "@/lib/api";
import { HttpError, requireAdminApi } from "@/lib/auth";
import { dbConnect } from "@/lib/mongodb";
import { invalidate } from "@/lib/cache";
import { releaseUpload } from "@/lib/uploads";
import { getResource } from "@/services/admin-resources";
import { sendConsultationConfirmation } from "@/services/notify.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ resource: string; id: string }> };

async function resolve(ctx: Ctx) {
  const { resource, id } = await ctx.params;
  const r = getResource(resource);
  if (!r) throw new HttpError(404, "Unknown resource.");
  if (!isValidObjectId(id)) throw new HttpError(400, "Invalid id.");
  await dbConnect();
  return { r, id, resource };
}

export const GET = handle(async (req: Request, ctx: Ctx) => {
  await requireAdminApi(req);
  const { r, id } = await resolve(ctx);
  const item = await r.model.findById(id, { dedupeKey: 0 }).lean();
  if (!item) throw new HttpError(404, "Not found.");
  return json({ success: true, item });
});

export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  await requireAdminApi(req);
  const { r, id, resource } = await resolve(ctx);
  const body = (await readJson(req)) as Record<string, unknown>;
  const schema = r.update as unknown as { partial?: () => { parse: (v: unknown) => unknown }; parse: (v: unknown) => unknown };
  // Toggle-style PATCHes (e.g. { isPublished: false }) are allowed on content resources too.
  const parsed = (r.partialUpdate || !schema.partial ? schema.parse(body) : schema.partial().parse(body)) as Record<string, unknown>;
  // Zod fills defaults for omitted keys; keep only fields the client actually sent so a
  // one-field toggle (e.g. { isPublished: false }) never blanks other fields.
  const data = Object.fromEntries(Object.entries(parsed).filter(([k]) => k in body));
  const before = await r.model.findById(id).lean<Record<string, unknown>>();
  if (!before) throw new HttpError(404, "Not found.");

  const update: Record<string, unknown> = { ...data };
  if ("confirmedDate" in update) update.confirmedDate = update.confirmedDate ? new Date(String(update.confirmedDate)) : null;
  const item = await r.model.findByIdAndUpdate(id, update, { new: true, runValidators: true, projection: { dedupeKey: 0 } }).lean<Record<string, unknown>>();

  // Content saved successfully — now the previous image can be released if nothing else uses it.
  if (r.imageField && before[r.imageField] !== item?.[r.imageField]) await releaseUpload(before[r.imageField] as string);
  if (r.tag) invalidate(r.tag);

  let emailStatus: string | undefined;
  if (resource === "consultations" && body.sendConfirmationEmail === true && item?.status === "Confirmed") emailStatus = await sendConsultationConfirmation(id);
  return json({ success: true, item, emailStatus });
});

export const DELETE = handle(async (req: Request, ctx: Ctx) => {
  await requireAdminApi(req);
  const { r, id } = await resolve(ctx);
  const doc = await r.model.findByIdAndDelete(id).lean<Record<string, unknown>>();
  if (!doc) throw new HttpError(404, "Not found.");
  if (r.imageField) await releaseUpload(doc[r.imageField] as string);
  if (r.tag) invalidate(r.tag);
  return json({ success: true });
});
