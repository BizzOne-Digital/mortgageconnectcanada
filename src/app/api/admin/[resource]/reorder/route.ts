import { z } from "zod";
import { handle, json, readJson } from "@/lib/api";
import { HttpError, requireAdminApi } from "@/lib/auth";
import { dbConnect } from "@/lib/mongodb";
import { invalidate } from "@/lib/cache";
import { getResource } from "@/services/admin-resources";

export const runtime = "nodejs";
const schema = z.object({ ids: z.array(z.string().regex(/^[a-f0-9]{24}$/)).min(1).max(500) });

export const POST = handle(async (req: Request, ctx: { params: Promise<{ resource: string }> }) => {
  await requireAdminApi(req);
  const r = getResource((await ctx.params).resource);
  if (!r?.reorderable) throw new HttpError(400, "This list cannot be reordered.");
  const { ids } = schema.parse(await readJson(req));
  await dbConnect();
  await r.model.bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { $set: { sortOrder: i + 1 } } } })));
  if (r.tag) invalidate(r.tag);
  return json({ success: true });
});
