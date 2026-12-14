import "server-only";
import { HttpError, assertSameOrigin, sha256 } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/utils";

/** Shared protections for public form endpoints. */
export async function guardPublicSubmission(req: Request, bucket: string, data: { company?: string; startedAt?: number }) {
  assertSameOrigin(req);
  // Honeypot or submitted faster than a human could type: pretend success, store nothing.
  if (data.company) return { spam: true };
  if (data.startedAt && Date.now() - data.startedAt < 3000) return { spam: true };
  const ip = clientIp(req.headers);
  const rl = await rateLimit(`${bucket}:${sha256(ip)}`, 5, 600);
  if (!rl.ok) throw new HttpError(429, `Too many submissions. Please try again in ${Math.ceil(rl.retryAfter / 60)} minute(s), or call us directly.`);
  return { spam: false };
}

/** Same person + same content within 10 minutes = accidental double submit. */
export function dedupeKey(...parts: unknown[]) {
  return sha256(parts.map((p) => String(p ?? "").toLowerCase().trim()).join("|"));
}
export const DEDUPE_WINDOW_MS = 10 * 60 * 1000;
