import bcrypt from "bcryptjs";
import { handle, json, readJson } from "@/lib/api";
import { HttpError, requireAdminApi, sha256 } from "@/lib/auth";
import { dbConnect } from "@/lib/mongodb";
import { passwordChangeSchema } from "@/lib/validation";
import { cookies } from "next/headers";
import { AdminSession, AdminUser } from "@/models";
import { SESSION_COOKIE } from "@/lib/auth";

export const runtime = "nodejs";

export const PUT = handle(async (req: Request) => {
  const admin = await requireAdminApi(req);
  const data = passwordChangeSchema.parse(await readJson(req, 4000));
  await dbConnect();
  const user = await AdminUser.findById(admin.id).select("+passwordHash");
  if (!user || !(await bcrypt.compare(data.currentPassword, user.passwordHash))) throw new HttpError(400, "Current password is incorrect.");
  user.passwordHash = await bcrypt.hash(data.newPassword, 12);
  if (data.name) user.name = data.name;
  await user.save();
  // Sign out every other session for this account.
  const current = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  await AdminSession.deleteMany({ userId: user._id, tokenHash: { $ne: sha256(current) } });
  return json({ success: true });
});
