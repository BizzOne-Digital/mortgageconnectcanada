import { handle, json, readJson } from "@/lib/api";
import { HttpError, requireAdminApi } from "@/lib/auth";
import { dbConnect } from "@/lib/mongodb";
import { invalidate } from "@/lib/cache";
import { escapeRegex } from "@/lib/utils";
import { getResource } from "@/services/admin-resources";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ resource: string }> };

export const GET = handle(async (req: Request, ctx: Ctx) => {
  await requireAdminApi(req);
  const r = getResource((await ctx.params).resource);
  if (!r) throw new HttpError(404, "Unknown resource.");
  await dbConnect();
  const sp = new URL(req.url).searchParams;
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const limit = Math.min(100, Math.max(1, Number(sp.get("limit")) || 20));
  const filter: Record<string, unknown> = {};
  for (const f of r.filters) {
    const v = sp.get(f);
    if (v === null || v === "") continue;
    filter[f] = v === "true" ? true : v === "false" ? false : String(v).slice(0, 100);
  }
  const q = sp.get("q")?.trim().slice(0, 100);
  if (q) filter.$or = r.search.map((f) => ({ [f]: { $regex: escapeRegex(q), $options: "i" } }));
  const [items, total] = await Promise.all([
    r.model.find(filter, { dedupeKey: 0, __v: 0 }).sort(r.sort).skip((page - 1) * limit).limit(limit).lean(),
    r.model.countDocuments(filter),
  ]);
  return json({ success: true, items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

export const POST = handle(async (req: Request, ctx: Ctx) => {
  await requireAdminApi(req);
  const r = getResource((await ctx.params).resource);
  if (!r?.create) throw new HttpError(405, "Records of this type cannot be created here.");
  const data = r.create.parse(await readJson(req)) as Record<string, unknown>;
  await dbConnect();
  if (r.reorderable && !data.sortOrder) {
    const last = await r.model.findOne({}, { sortOrder: 1 }).sort({ sortOrder: -1 }).lean<{ sortOrder?: number }>();
    data.sortOrder = (last?.sortOrder ?? 0) + 1;
  }
  const doc = await r.model.create(data);
  if (r.tag) invalidate(r.tag);
  return json({ success: true, item: doc.toObject() }, 201);
});
