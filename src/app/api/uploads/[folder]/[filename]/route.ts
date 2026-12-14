import { dbConnect } from "@/lib/mongodb";
import { FILENAME_RE, FOLDER_RE } from "@/lib/uploads";
import { StoredUpload } from "@/models";

export const runtime = "nodejs";

const notFound = () => new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain", "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=60" } });

export async function GET(req: Request, ctx: { params: Promise<{ folder: string; filename: string }> }) {
  const { folder, filename } = await ctx.params;
  if (!FOLDER_RE.test(folder) || !FILENAME_RE.test(filename)) return notFound();
  try {
    await dbConnect();
    const doc = await StoredUpload.findOne({ folder, filename }, { data: 1, mimeType: 1, size: 1, updatedAt: 1 }).select("+data").lean();
    if (!doc) return notFound();
    const etag = `"${filename}-${doc.size}"`;
    const headers = {
      "Content-Type": doc.mimeType,
      "Cache-Control": "public, max-age=31536000, immutable", // filenames are unique UUIDs
      ETag: etag,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; sandbox",
    };
    if (req.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
    const data = doc.data as unknown as { buffer?: Buffer } & Buffer;
    const bytes = Buffer.isBuffer(data) ? data : Buffer.from((data as unknown as { buffer: ArrayBuffer }).buffer);
    return new Response(new Uint8Array(bytes), { headers: { ...headers, "Content-Length": String(bytes.length) } });
  } catch (err) {
    console.error("[uploads]", (err as Error).message);
    return new Response("Unavailable", { status: 503 });
  }
}
