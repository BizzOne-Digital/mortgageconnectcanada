import bcrypt from "bcryptjs";
import { handle, json, readJson } from "@/lib/api";
import { HttpError, assertSameOrigin, createSession, sha256 } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { dbConnect } from "@/lib/mongodb";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/utils";
import { AdminUser } from "@/models";

export const runtime = "nodejs";
// Used to keep response time similar when the email does not exist.
const DUMMY_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO5pX2yJ7dJ3o2r5Y8sQ9E7W7yJp6S1aK";

export const POST = handle(async (req: Request) => {
  assertSameOrigin(req);
  const { email, password } = loginSchema.parse(await readJson(req, 4000));
  await dbConnect();
  const ip = sha256(clientIp(req.headers));
  const [byIp, byEmail] = await Promise.all([rateLimit(`login-ip:${ip}`, 10, 900), rateLimit(`login-email:${sha256(email)}`, 5, 900)]);
  if (!byIp.ok || !byEmail.ok) throw new HttpError(429, "Too many login attempts. Please wait 15 minutes and try again.");

  const user = await AdminUser.findOne({ email, isActive: true }).select("+passwordHash");
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, "Incorrect email or password.");
  user.lastLoginAt = new Date();
  await user.save();
  await createSession(String(user._id));
  return json({ success: true });
});
