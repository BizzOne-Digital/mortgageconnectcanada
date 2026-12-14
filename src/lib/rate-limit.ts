import "server-only";
import { dbConnect } from "./mongodb";
import { RateLimit } from "@/models";

/** Fixed-window limiter stored in MongoDB, so it works across serverless instances. */
export async function rateLimit(key: string, limit: number, windowSec: number) {
  await dbConnect();
  const now = new Date();
  // Reset expired window (TTL cleanup can lag up to 60s).
  await RateLimit.deleteOne({ key, expiresAt: { $lte: now } });
  const doc = await RateLimit.findOneAndUpdate(
    { key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now.getTime() + windowSec * 1000) } },
    { upsert: true, new: true, lean: true }
  );
  const ok = (doc?.count ?? 1) <= limit;
  const retryAfter = doc ? Math.max(1, Math.ceil((new Date(doc.expiresAt).getTime() - now.getTime()) / 1000)) : windowSec;
  return { ok, retryAfter };
}
