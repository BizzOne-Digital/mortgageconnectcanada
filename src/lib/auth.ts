import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { dbConnect } from "./mongodb";
import { AdminSession, AdminUser } from "@/models";

export const SESSION_COOKIE = "mcc_admin";
export const CSRF_COOKIE = "mcc_csrf";
const SESSION_DAYS = 7;
const isProd = process.env.NODE_ENV === "production";

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters.");
  return s;
}
const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

export function csrfFor(sessionToken: string) {
  return createHmac("sha256", secret()).update("csrf:" + sessionToken).digest("base64url");
}

export async function createSession(userId: string) {
  await dbConnect();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await AdminSession.create({ userId, tokenHash: sha256(token), expiresAt });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, { httpOnly: true, secure: isProd, sameSite: "strict", path: "/", expires: expiresAt });
  // Double-submit CSRF token: readable by admin JS, bound to the session via HMAC.
  jar.set(CSRF_COOKIE, csrfFor(token), { httpOnly: false, secure: isProd, sameSite: "strict", path: "/", expires: expiresAt });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await dbConnect();
    await AdminSession.deleteOne({ tokenHash: sha256(token) });
  }
  jar.delete(SESSION_COOKIE);
  jar.delete(CSRF_COOKIE);
}

export type AdminIdentity = { id: string; name: string; email: string; role: string };

export async function getAdmin(): Promise<AdminIdentity | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  await dbConnect();
  const session = await AdminSession.findOne({ tokenHash: sha256(token), expiresAt: { $gt: new Date() } }, { userId: 1 }).lean();
  if (!session) return null;
  const user = await AdminUser.findOne({ _id: session.userId, isActive: true }, { name: 1, email: 1, role: 1 }).lean();
  if (!user) return null;
  return { id: String(user._id), name: user.name, email: user.email, role: user.role };
}

/** For server components/pages. */
export async function requireAdminPage() {
  const admin = await getAdmin().catch(() => null);
  if (!admin) redirect("/admin/login");
  return admin;
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** For route handlers. Checks session and, for state-changing methods, the CSRF token + origin. */
export async function requireAdminApi(req: Request) {
  const admin = await getAdmin();
  if (!admin) throw new HttpError(401, "Not authenticated.");
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    assertSameOrigin(req);
    const jar = await cookies();
    const token = jar.get(SESSION_COOKIE)!.value;
    const sent = req.headers.get("x-csrf-token") || "";
    const expected = csrfFor(token);
    const a = Buffer.from(sent);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) throw new HttpError(403, "Invalid security token. Please refresh the page.");
  }
  return admin;
}

/** Rejects cross-site POSTs (public forms and admin). */
export function assertSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return; // Same-origin fetches from older browsers may omit Origin; SameSite cookies still protect admin.
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  try {
    if (new URL(origin).host !== host) throw new HttpError(403, "Cross-origin request rejected.");
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(403, "Invalid origin.");
  }
}

export { sha256 };
