import { z } from "zod";
import { handle, json, readJson } from "@/lib/api";
import { HttpError, requireAdminApi } from "@/lib/auth";
import { dbConnect } from "@/lib/mongodb";
import { invalidate, TAGS } from "@/lib/cache";
import { pageContentSchema } from "@/lib/validation";
import { releaseUpload } from "@/lib/uploads";
import { PAGE_DEFS } from "@/constants/site";
import { PageContent } from "@/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = handle(async (req: Request) => {
  await requireAdminApi(req);
  await dbConnect();
  const docs = await PageContent.find({}, { pageKey: 1, sections: 1, seoTitle: 1, seoDescription: 1 }).lean();
  return json({ success: true, pages: docs });
});

export const PUT = handle(async (req: Request) => {
  await requireAdminApi(req);
  const body = (await readJson(req, 200_000)) as { pageKey?: string };
  const pageKey = z.string().parse(body.pageKey);
  const def = PAGE_DEFS.find((p) => p.pageKey === pageKey);
  if (!def) throw new HttpError(404, "Unknown page.");
  const data = pageContentSchema.parse(body);
  // Only keep known keys with the right type.
  const sections: Record<string, string | boolean> = {};
  for (const f of def.fields) {
    const v = data.sections[f.key];
    if (v === undefined) continue;
    sections[f.key] = f.type === "toggle" ? Boolean(v) : String(v);
  }
  await dbConnect();
  const before = await PageContent.findOne({ pageKey }, { sections: 1 }).lean();
  await PageContent.updateOne({ pageKey }, { $set: { pageKey, title: def.label, sections, seoTitle: data.seoTitle, seoDescription: data.seoDescription } }, { upsert: true });
  for (const f of def.fields.filter((x) => x.type === "image")) {
    const old = (before?.sections ?? {})[f.key];
    if (typeof old === "string" && old !== sections[f.key]) await releaseUpload(old);
  }
  invalidate(TAGS.pages);
  return json({ success: true });
});
