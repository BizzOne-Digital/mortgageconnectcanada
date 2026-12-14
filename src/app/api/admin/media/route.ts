import { handle, json } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { dbConnect } from "@/lib/mongodb";
import { isUploadReferenced } from "@/lib/uploads";
import { StoredUpload } from "@/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Lists stored uploads (metadata only, never binary data) with whether each is still in use.
export const GET = handle(async (req: Request) => {
  await requireAdminApi(req);
  await dbConnect();
  const sp = new URL(req.url).searchParams;
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const limit = 24;
  const [rows, total] = await Promise.all([
    StoredUpload.find({}, { folder: 1, filename: 1, mimeType: 1, size: 1, createdAt: 1 }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    StoredUpload.countDocuments({}),
  ]);
  const items = await Promise.all(rows.map(async (r) => {
    const url = `/api/uploads/${r.folder}/${r.filename}`;
    return { ...r, _id: String(r._id), url, inUse: await isUploadReferenced(url) };
  }));
  return json({ success: true, items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});
